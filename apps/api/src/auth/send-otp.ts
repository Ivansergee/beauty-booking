interface SendOtpParams {
  phoneNumber: string;
  code: string;
}

export async function sendOtp({ phoneNumber, code }: SendOtpParams) {
  if (process.env.NODE_ENV !== 'development') {
    throw new Error('OTP delivery is not configured');
  }

  const response = await fetch('http://127.0.0.1:8025/api/v1/send', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      From: {
        Email: 'noreply@beauty-booking.test',
        Name: 'Beauty Booking',
      },
      To: [
        {
          Email: 'customer@example.test',
        },
      ],
      Subject: `Verification code for ***${phoneNumber.slice(-4)}`,
      Text: `Your verification code is ${code}. It expires in 5 minutes.`,
    }),
    signal: AbortSignal.timeout(5000),
  });

  if (!response.ok) {
    throw new Error(`OTP delivery failed: ${response.status}`);
  }
}
