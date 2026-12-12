
from rest_framework.permissions import BasePermission


class IsActiveHealthcareStaff(BasePermission):
    message = "Your staff account is inactive or you do not have access to this clinic."

    def has_permission(self, request, view):
        user = request.user

        if not user or not user.is_authenticated or not user.is_active:
            return False

        staff = getattr(user, "staff_profile", None)

        if not staff:
            return False

        return staff.is_active and staff.facility.is_active


class IsClinicAdministrator(IsActiveHealthcareStaff):
    message = "Only clinic administrators can perform this action."

    def has_permission(self, request, view):
        return (
            super().has_permission(request, view)
            and request.user.staff_profile.staff_role == "admin"
        )


class IsNurse(IsActiveHealthcareStaff):
    message = "Only nurses can access this section."

    def has_permission(self, request, view):
        return (
            super().has_permission(request, view)
            and request.user.staff_profile.staff_role == "nurse"
        )


class IsMidwife(IsActiveHealthcareStaff):
    message = "Only midwives can access this section."

    def has_permission(self, request, view):
        return (
            super().has_permission(request, view)
            and request.user.staff_profile.staff_role == "midwife"
        )


class IsDoctor(IsActiveHealthcareStaff):
    message = "Only doctors can access this section."

    def has_permission(self, request, view):
        return (
            super().has_permission(request, view)
            and request.user.staff_profile.staff_role == "doctor"
        )


class IsClinicalStaff(IsActiveHealthcareStaff):
    message = "Only nurses, midwives and doctors can perform clinical actions."

    def has_permission(self, request, view):
        if not super().has_permission(request, view):
            return False

        return request.user.staff_profile.staff_role in [
            "nurse",
            "midwife",
            "doctor",
        ]


class IsClinicalStaffOrClinicAdmin(IsActiveHealthcareStaff):
    message = "Only clinic staff can access antenatal visits."

    def has_permission(self, request, view):
        if not super().has_permission(request, view):
            return False

        staff_role = request.user.staff_profile.staff_role
        return staff_role in ["admin", "nurse", "midwife", "doctor"]
