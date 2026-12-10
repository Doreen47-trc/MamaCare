
import os
import secrets
from decimal import Decimal, InvalidOperation

from django.db import transaction
from django.utils import timezone
from django.shortcuts import get_object_or_404

from rest_framework import generics, status
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.exceptions import ValidationError, PermissionDenied
from rest_framework.views import APIView
from rest_framework.response import Response

from .models import Appointment, AppointmentPayment
from .serializers import AppointmentSerializer
from .mpesa import (
    MpesaError,
    initiate_stk_push,
    normalize_phone_number,
    query_stk_push,
)
from pregnancy.models import Pregnancy


# =====================================================
# MOTHER APPOINTMENTS
# =====================================================

class AppointmentListCreateView(generics.ListCreateAPIView):
    serializer_class = AppointmentSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Appointment.objects.filter(
            mother=self.request.user
        ).select_related('pregnancy')

    def perform_create(self, serializer):
        pregnancy_id = self.request.data.get('pregnancy')

        try:
            pregnancy = Pregnancy.objects.get(
                id=pregnancy_id,
                mother=self.request.user
            )
        except (Pregnancy.DoesNotExist, TypeError, ValueError):
            raise ValidationError({
                'pregnancy': 'Choose a pregnancy belonging to your account.'
            })

        serializer.save(
            mother=self.request.user,
            pregnancy=pregnancy,
            status='scheduled'
        )


# =====================================================
# MOTHER APPOINTMENT DETAILS
# =====================================================

class AppointmentDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = AppointmentSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Appointment.objects.filter(
            mother=self.request.user
        )

    def perform_update(self, serializer):
        appointment = self.get_object()
        requested_status = self.request.data.get('status')

        # Mothers may cancel but cannot mark appointments as paid.
        if requested_status is not None:
            if requested_status != 'cancelled':
                raise ValidationError({
                    'status': 'Appointment status can only be changed by the payment or clinic system.'
                })

            if appointment.status in ('completed', 'cancelled'):
                raise ValidationError({
                    'status': 'This appointment cannot be cancelled.'
                })

        pregnancy = serializer.validated_data.get(
            'pregnancy',
            appointment.pregnancy
        )

        if pregnancy.mother != self.request.user:
            raise ValidationError({
                'pregnancy': 'You can only use your own pregnancy record.'
            })

        serializer.save(mother=self.request.user)


# =====================================================
# INITIATE APPOINTMENT PAYMENT
# MOTHER ONLY
# =====================================================

class AppointmentPaymentInitiateView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        appointment_id = request.data.get('appointment')
        phone_number = request.data.get('phone_number')

        if not appointment_id or not phone_number:
            return Response({
                'message': 'Appointment and M-Pesa phone number are required.'
            }, status=status.HTTP_400_BAD_REQUEST)

        try:
            phone_number = normalize_phone_number(phone_number)
        except MpesaError as exc:
            return Response({
                'message': str(exc)
            }, status=status.HTTP_400_BAD_REQUEST)

        with transaction.atomic():
            appointment = get_object_or_404(
                Appointment.objects.select_for_update(),
                id=appointment_id,
                mother=request.user
            )

            if appointment.status != 'awaiting_payment':
                return Response({
                    'message': 'This appointment is not awaiting payment.'
                }, status=status.HTTP_400_BAD_REQUEST)

            if appointment.payments.filter(
                status='successful'
            ).exists():
                return Response({
                    'message': 'This appointment has already been paid for.'
                }, status=status.HTTP_400_BAD_REQUEST)

            pending_payment = appointment.payments.filter(
                status='pending'
            ).first()

            if pending_payment:
                return Response({
                    'message': 'A payment request is already pending. Check your phone or payment status.',
                    'payment_id': pending_payment.id,
                    'payment_status': pending_payment.status,
                }, status=status.HTTP_409_CONFLICT)

            # Amount is fixed on the server.
            payment = AppointmentPayment.objects.create(
                appointment=appointment,
                amount=500,
                currency='KES',
                phone_number=phone_number,
                status='schedulded'
            )

        try:
            mpesa_response = initiate_stk_push(payment)

            payment.merchant_request_id = mpesa_response.get(
                'MerchantRequestID', ''
            )
            payment.checkout_request_id = mpesa_response[
                'CheckoutRequestID'
            ]
            payment.save(update_fields=[
                'merchant_request_id',
                'checkout_request_id',
                'updated_at'
            ])

            return Response({
                'message': 'M-Pesa payment prompt sent. Check your phone and enter your PIN.',
                'payment_id': payment.id,
                'amount': payment.amount,
                'currency': payment.currency,
                'payment_status': payment.status,
            }, status=status.HTTP_202_ACCEPTED)

        except MpesaError as exc:
            payment.status = 'failed'
            payment.result_description = str(exc)
            payment.save(update_fields=[
                'status',
                'result_description',
                'updated_at'
            ])

            return Response({
                'message': str(exc),
                'payment_status': payment.status,
            }, status=status.HTTP_502_BAD_GATEWAY)


# =====================================================
# CHECK PAYMENT STATUS
# MOTHER ONLY
# =====================================================

class AppointmentPaymentStatusView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, pk):
        payment = get_object_or_404(
            AppointmentPayment.objects.select_related('appointment'),
            id=pk,
            appointment__mother=request.user
        )

        return Response({
            'payment_id': payment.id,
            'appointment_id': payment.appointment_id,
            'amount': payment.amount,
            'currency': payment.currency,
            'status': payment.status,
            'receipt_number': payment.mpesa_receipt_number,
            'paid_at': payment.paid_at,
            'appointment_status': payment.appointment.status,
        })


# =====================================================
# SAFARICOM PAYMENT CALLBACK
# PUBLIC ENDPOINT - PROTECTED BY SECRET URL TOKEN
# =====================================================

class MpesaCallbackView(APIView):
    authentication_classes = []
    permission_classes = [AllowAny]

    def post(self, request, token):
        expected_token = os.getenv('MPESA_CALLBACK_TOKEN')

        if (
            not expected_token
            or not secrets.compare_digest(token, expected_token)
        ):
            return Response({
                'message': 'Invalid callback token.'
            }, status=status.HTTP_403_FORBIDDEN)

        callback = (
            request.data.get('Body', {})
            .get('stkCallback', {})
        )

        checkout_id = callback.get('CheckoutRequestID')

        if not checkout_id:
            return Response({
                'message': 'Checkout request ID is missing.'
            }, status=status.HTTP_400_BAD_REQUEST)

        payment = AppointmentPayment.objects.filter(
            checkout_request_id=checkout_id
        ).select_related('appointment').first()

        if not payment:
            return Response({
                'message': 'Payment record not found.'
            }, status=status.HTTP_404_NOT_FOUND)

        # Make callback processing idempotent.
        if payment.status == 'successful':
            return Response({
                'ResultCode': 0,
                'ResultDesc': 'Payment already processed.'
            })

        result_code = callback.get('ResultCode')
        result_description = callback.get('ResultDesc', '')

        if str(result_code) != '0':
            payment.status = 'failed'
            payment.result_code = str(result_code)
            payment.result_description = result_description
            payment.save(update_fields=[
                'status',
                'result_code',
                'result_description',
                'updated_at'
            ])

            return Response({
                'ResultCode': 0,
                'ResultDesc': 'Payment failure recorded.'
            })

        # Read the callback transaction details.
        items = (
            callback.get('CallbackMetadata', {})
            .get('Item', [])
        )

        metadata = {
            item.get('Name'): item.get('Value')
            for item in items
        }

        receipt = metadata.get('MpesaReceiptNumber')
        callback_amount = metadata.get('Amount')
        callback_phone = metadata.get('PhoneNumber')

        if not receipt or callback_amount is None or callback_phone is None:
            return Response({
                'message': 'Payment callback is missing required transaction details.'
            }, status=status.HTTP_400_BAD_REQUEST)

        try:
            received_amount = Decimal(str(callback_amount))
            received_phone = normalize_phone_number(callback_phone)
        except (InvalidOperation, MpesaError):
            return Response({
                'message': 'Invalid payment transaction details.'
            }, status=status.HTTP_400_BAD_REQUEST)

        if (
            received_amount != Decimal(payment.amount)
            or received_phone != payment.phone_number
        ):
            return Response({
                'message': 'Payment amount or phone number does not match the payment record.'
            }, status=status.HTTP_400_BAD_REQUEST)

        # Confirm the transaction status directly with Safaricom.
        try:
            verification = query_stk_push(checkout_id)
        except MpesaError:
            return Response({
                'message': 'Unable to verify the payment with Safaricom. Please retry the callback.'
            }, status=status.HTTP_503_SERVICE_UNAVAILABLE)

        if (
            str(verification.get('ResultCode')) != '0'
            or verification.get('CheckoutRequestID') != checkout_id
        ):
            return Response({
                'message': 'Safaricom has not confirmed this payment.'
            }, status=status.HTTP_400_BAD_REQUEST)

        # Update payment and appointment together.
        with transaction.atomic():
            payment = AppointmentPayment.objects.select_for_update().get(
                id=payment.id
            )

            if payment.status != 'successful':
                payment.status = 'successful'
                payment.result_code = '0'
                payment.result_description = result_description
                payment.mpesa_receipt_number = str(receipt)
                payment.paid_at = timezone.now()

                payment.save(update_fields=[
                    'status',
                    'result_code',
                    'result_description',
                    'mpesa_receipt_number',
                    'paid_at',
                    'updated_at'
                ])

                appointment = Appointment.objects.select_for_update().get(
                    id=payment.appointment_id
                )

                if appointment.status == 'awaiting_payment':
                    appointment.status = 'scheduled'
                    appointment.save(update_fields=[
                        'status',
                        'updated_at'
                    ])

        return Response({
            'ResultCode': 0,
            'ResultDesc': 'Payment verified and recorded successfully.'
        })


# =====================================================
# STAFF COMPLETE APPOINTMENT
# =====================================================

class StaffCompleteAppointmentView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request, pk):
        staff = getattr(request.user, 'staff_profile', None)

        if not staff or not staff.is_active:
            raise PermissionDenied(
                'You must be an active healthcare staff member.'
            )

        facility = staff.facility

        try:
            appointment = Appointment.objects.get(
                id=pk,
                clinic_name=facility.name
            )
        except Appointment.DoesNotExist:
            return Response({
                'message': 'Appointment not found at your facility.'
            }, status=status.HTTP_404_NOT_FOUND)

        if appointment.status == 'cancelled':
            return Response({
                'message': 'Cancelled appointments cannot be completed.'
            }, status=status.HTTP_400_BAD_REQUEST)

        if appointment.status != 'scheduled':
            return Response({
                'message': 'Only paid and confirmed appointments can be completed.'
            }, status=status.HTTP_400_BAD_REQUEST)

        appointment.status = 'completed'
        appointment.save(update_fields=['status', 'updated_at'])

        return Response({
            'message': 'Appointment marked as completed successfully.',
            'appointment': AppointmentSerializer(appointment).data
        }, status=status.HTTP_200_OK)


# =====================================================
# STAFF APPOINTMENT LIST
# =====================================================

class StaffAppointmentListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        staff = getattr(request.user, 'staff_profile', None)

        if not staff or not staff.is_active:
            raise PermissionDenied(
                'You must be an active healthcare staff member.'
            )

        facility = staff.facility

        appointments = Appointment.objects.filter(
            clinic_name=facility.name
        ).select_related(
            'mother',
            'pregnancy'
        ).order_by(
            'appointment_date',
            'appointment_time'
        )

        serializer = AppointmentSerializer(
            appointments,
            many=True
        )

        return Response(serializer.data, status=status.HTTP_200_OK)
