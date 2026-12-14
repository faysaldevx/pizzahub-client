// POST /api/upload  (multipart form-data with a "image" file)
// Uploads the image to ImgBB on the SERVER so the API key is never exposed to the browser.

const MAX_SIZE = 5 * 1024 * 1024; // 5 MB
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

export async function POST(request) {
  try {
    const apiKey = process.env.IMGBB_API_KEY;
    if (!apiKey) {
      return Response.json({ message: "Image upload is not configured" }, { status: 503 });
    }

    const formData = await request.formData();
    const file = formData.get("image");

    if (!file || typeof file === "string") {
      return Response.json({ message: "Please choose an image" }, { status: 400 });
    }
    if (!ALLOWED_TYPES.includes(file.type)) {
      return Response.json({ message: "Only JPG, PNG, WEBP or GIF images are allowed" }, { status: 400 });
    }
    if (file.size > MAX_SIZE) {
      return Response.json({ message: "Image must be smaller than 5 MB" }, { status: 400 });
    }

    // Forward the file to ImgBB
    const imgbbForm = new FormData();
    imgbbForm.append("image", file);

    const res = await fetch(`https://api.imgbb.com/1/upload?key=${apiKey}`, {
      method: "POST",
      body: imgbbForm,
    });
    const data = await res.json();

    if (!res.ok || !data?.success) {
      return Response.json({ message: data?.error?.message || "Upload failed" }, { status: 502 });
    }

    return Response.json({ url: data.data.display_url || data.data.url });
  } catch (error) {
    return Response.json({ message: "Upload failed. Please try again." }, { status: 500 });
  }
}
