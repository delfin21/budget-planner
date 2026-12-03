
import { NextResponse } from "next/server";

export async function POST() {
  // AI requests remain disabled until we implement:
  // 1. User authentication
  // 2. Daily message limits
  // 3. Monthly spending protection
  // 4. Secure API key configuration

  return NextResponse.json(
    {
      error: "BudgetWise AI is not enabled yet.",
      message:
        "We are setting up usage limits to keep AI requests safe.",
    },
    { status: 503 }
  );
}
