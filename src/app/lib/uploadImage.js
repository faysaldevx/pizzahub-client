// Upload one image file through our own /api/upload route (which talks to ImgBB)
export const uploadImage = async (file) => {
  const formData = new FormData();
  formData.append("image", file);

  const res = await fetch("/api/upload", { method: "POST", body: formData });
  const data = await res.json().catch(() => ({}));

  if (!res.ok) throw new Error(data.message || "Upload failed");
  return data.url;
};
