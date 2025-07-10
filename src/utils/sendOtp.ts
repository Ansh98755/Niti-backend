import axios from "axios";

export async function sendOtp(phoneNumber: string, otp: string, apiKey: string) {
  const url = "https://www.fast2sms.com/dev/bulkV2";
  const headers = {
    authorization: apiKey,
    "Content-Type": "application/json"
  };
  const data = {
    variables_values: otp,
    route: "otp",
    numbers: phoneNumber
  };

  return axios.post(url, data, { headers });
}