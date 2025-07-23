import axios from "axios";

export async function sendOtp(
  phoneNumber: string,
  otp: string,
  apiKey: string
) {
  console.log("API key:", apiKey);

  const url = "https://www.fast2sms.com/dev/bulkV2";
  const headers = {
    authorization: apiKey,
    "Content-Type": "application/x-www-form-urlencoded", // important
  };
  const formData = new URLSearchParams({
    route: "otp",
    sender_id: "NITI",
    variables_values: otp,
    numbers: phoneNumber, // string format
  }).toString();

  try {
    const res = await axios.post(url, formData, { headers });
    console.log("OTP response:", res.data);
    return res.data;
  } catch (err: any) {
    console.error("OTP send error:", err.response?.data || err.message);
    throw err;
  }
}
