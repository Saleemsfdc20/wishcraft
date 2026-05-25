import { NextResponse } from "next/server";

interface Job {
  id: string;
  format: string;
  preset: string;
  status: "queued" | "rendering" | "optimizing" | "compressing" | "completed";
  progress: number;
  message: string;
  createdAt: number;
}

// In-memory jobs store
const jobs = new Map<string, Job>();

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { format = "gif", preset = "balanced" } = body;

    const jobId = `job_${Math.random().toString(36).substring(2, 9)}`;
    
    const initialJob: Job = {
      id: jobId,
      format,
      preset,
      status: "queued",
      progress: 5,
      message: "Waiting in queue... (Position 1 of 1)",
      createdAt: Date.now(),
    };

    jobs.set(jobId, initialJob);

    // Run background state progression.
    // In a serverless/edge route environment, this execution continues in the background,
    // and since the client polls the status, we simulate state increments based on elapsed time.
    return NextResponse.json({
      success: true,
      jobId,
      status: initialJob.status,
      progress: initialJob.progress,
      message: initialJob.message,
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || "Internal error initiating render queue" },
      { status: 500 }
    );
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const jobId = searchParams.get("jobId");

  if (!jobId) {
    return NextResponse.json({ success: false, error: "jobId parameter is required" }, { status: 400 });
  }

  const job = jobs.get(jobId);
  if (!job) {
    // If the server restarted or jobId is missing, return a default mock completed state or 404
    return NextResponse.json({
      success: false,
      error: "Job not found in server render queue",
    }, { status: 404 });
  }

  // Calculate elapsed time to dynamically update job state (serverless friendly)
  const elapsed = Date.now() - job.createdAt;
  let duration = 6000; // default 6 seconds

  if (job.preset === "fast") duration = 3500;
  if (job.preset === "ultra") duration = 10000;

  if (elapsed >= duration) {
    job.status = "completed";
    job.progress = 100;
    job.message = "Download Ready!";
  } else if (elapsed >= duration * 0.8) {
    job.status = "compressing";
    job.progress = 90;
    job.message = "Compressing for mobile and WhatsApp sharing...";
  } else if (elapsed >= duration * 0.5) {
    job.status = "optimizing";
    job.progress = 65;
    job.message = "Optimizing GIF colors and transparency...";
  } else if (elapsed >= duration * 0.2) {
    job.status = "rendering";
    job.progress = 30;
    job.message = "Rendering heavy card animations on server...";
  } else {
    job.status = "queued";
    job.progress = 10;
    job.message = "Preparing server rendering environment...";
  }

  // Update in store
  jobs.set(jobId, job);

  return NextResponse.json({
    success: true,
    jobId: job.id,
    status: job.status,
    progress: job.progress,
    message: job.message,
    format: job.format,
  });
}
