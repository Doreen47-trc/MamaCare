
import os
import re
import base64
import json as json_module
from datetime import datetime
from zoneinfo import ZoneInfo
from urllib import request as urllib_request
from urllib import error as urllib_error


class _MpesaHttpResponse:
    def __init__(self, response):
        self._response = response
        self.status_code = response.status

    def raise_for_status(self):
        if self.status_code < 200 or self.status_code >= 300:
            raise requests.RequestException(
                f"M-Pesa HTTP request failed with status {self.status_code}."
            )

    def json(self):
        body = self._response.read()
        return json.loads(body.decode("utf-8"))


class requests:
    class RequestException(Exception):
        pass

    @staticmethod
    def get(url, auth=None, timeout=None):
        headers = {}
        if auth:
            credentials = f"{auth[0]}:{auth[1]}".encode("utf-8")
            headers["Authorization"] = "Basic " + base64.b64encode(credentials).decode("utf-8")

        request = urllib_request.Request(url, headers=headers, method="GET")
        try:
            return _MpesaHttpResponse(urllib_request.urlopen(request, timeout=timeout))
        except urllib_error.URLError as exc:
            raise requests.RequestException("M-Pesa HTTP request failed.") from exc

    @staticmethod
    def post(url, json=None, headers=None, timeout=None):
        body = json_module.dumps(json).encode("utf-8") if json is not None else None
        request = urllib_request.Request(
            url,
            data=body,
            headers=headers or {},
            method="POST",
        )
        try:
            return _MpesaHttpResponse(urllib_request.urlopen(request, timeout=timeout))
        except urllib_error.URLError as exc:
            raise requests.RequestException("M-Pesa HTTP request failed.") from exc


class MpesaError(Exception):
    pass


def get_mpesa_config():
    environment = os.getenv("MPESA_ENVIRONMENT", "sandbox").lower()

    if environment == "sandbox":
        base_url = "https://sandbox.safaricom.co.ke"
    elif environment == "production":
        base_url = "https://api.safaricom.co.ke"
    else:
        raise MpesaError("Invalid M-Pesa environment.")

    config = {
        "base_url": base_url,
        "consumer_key": os.getenv("MPESA_CONSUMER_KEY"),
        "consumer_secret": os.getenv("MPESA_CONSUMER_SECRET"),
        "shortcode": os.getenv("MPESA_SHORTCODE"),
        "passkey": os.getenv("MPESA_PASSKEY"),
        "callback_url": os.getenv("MPESA_CALLBACK_URL"),
        "transaction_type": os.getenv(
            "MPESA_TRANSACTION_TYPE",
            "CustomerPayBillOnline"
        ),
    }

    required = [
        "consumer_key",
        "consumer_secret",
        "shortcode",
        "passkey",
    ]

    missing = [
        key for key in required
        if not config.get(key)
    ]

    if missing:
        raise MpesaError(
            "Missing M-Pesa settings: " + ", ".join(missing)
        )

    return config


def normalize_phone_number(phone_number):
    phone = re.sub(r"\D", "", str(phone_number))

    if phone.startswith("0") and len(phone) == 10:
        phone = "254" + phone[1:]

    if (
        len(phone) != 12
        or not phone.startswith(("2547", "2541"))
    ):
        raise MpesaError(
            "Enter a valid Kenyan M-Pesa phone number."
        )

    return phone


def get_access_token():
    config = get_mpesa_config()

    url = (
        f"{config['base_url']}"
        "/oauth/v1/generate?grant_type=client_credentials"
    )

    try:
        response = requests.get(
            url,
            auth=(
                config["consumer_key"],
                config["consumer_secret"]
            ),
            timeout=30
        )

        response.raise_for_status()
        data = response.json()

    except requests.RequestException as exc:
        raise MpesaError(
            "Unable to authenticate with M-Pesa."
        ) from exc

    except ValueError as exc:
        raise MpesaError(
            "Invalid M-Pesa authentication response."
        ) from exc

    token = data.get("access_token")

    if not token:
        raise MpesaError(
            "M-Pesa did not return an access token."
        )

    return token


def generate_password(config):
    timestamp = datetime.now(
        ZoneInfo("Africa/Nairobi")
    ).strftime("%Y%m%d%H%M%S")

    password_string = (
        config["shortcode"]
        + config["passkey"]
        + timestamp
    )

    password = base64.b64encode(
        password_string.encode("utf-8")
    ).decode("utf-8")

    return password, timestamp


def initiate_stk_push(payment):
    config = get_mpesa_config()

    callback_url = config["callback_url"]

    if not callback_url or not callback_url.startswith("https://"):
        raise MpesaError(
            "A public HTTPS M-Pesa callback URL is required."
        )

    phone_number = normalize_phone_number(
        payment.phone_number
    )

    access_token = get_access_token()

    password, timestamp = generate_password(config)

    payload = {
        "BusinessShortCode": config["shortcode"],
        "Password": password,
        "Timestamp": timestamp,
        "TransactionType": config["transaction_type"],
        "Amount": payment.amount,
        "PartyA": phone_number,
        "PartyB": config["shortcode"],
        "PhoneNumber": phone_number,
        "CallBackURL": callback_url,
        "AccountReference": f"MC{payment.appointment_id}",
        "TransactionDesc": "Clinic Visit",
    }

    url = (
        f"{config['base_url']}"
        "/mpesa/stkpush/v1/processrequest"
    )

    try:
        response = requests.post(
            url,
            json=payload,
            headers={
                "Authorization": f"Bearer {access_token}",
                "Content-Type": "application/json",
            },
            timeout=30
        )

        response.raise_for_status()
        data = response.json()

    except requests.RequestException as exc:
        raise MpesaError(
            "Unable to send the M-Pesa payment request."
        ) from exc

    except ValueError as exc:
        raise MpesaError(
            "Invalid M-Pesa payment response."
        ) from exc

    if data.get("ResponseCode") != "0":
        raise MpesaError(
            data.get(
                "ResponseDescription",
                "M-Pesa rejected the payment request."
            )
        )

    if not data.get("CheckoutRequestID"):
        raise MpesaError(
            "M-Pesa did not return a checkout request ID."
        )

    return data


def query_stk_push(checkout_request_id):
    config = get_mpesa_config()

    access_token = get_access_token()

    password, timestamp = generate_password(config)

    payload = {
        "BusinessShortCode": config["shortcode"],
        "Password": password,
        "Timestamp": timestamp,
        "CheckoutRequestID": checkout_request_id,
    }

    url = (
        f"{config['base_url']}"
        "/mpesa/stkpushquery/v1/query"
    )

    try:
        response = requests.post(
            url,
            json=payload,
            headers={
                "Authorization": f"Bearer {access_token}",
                "Content-Type": "application/json",
            },
            timeout=30
        )

        response.raise_for_status()
        return response.json()

    except requests.RequestException as exc:
        raise MpesaError(
            "Unable to check M-Pesa transaction status."
        ) from exc

    except ValueError as exc:
        raise MpesaError(
            "Invalid M-Pesa transaction status response."
        ) from exc
