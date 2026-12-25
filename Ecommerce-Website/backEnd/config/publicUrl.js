// Address put in front of uploaded file paths. Set it to an empty string when
// the frontend and backend share one address.
export function uploadUrl(folder, filename) {
  const base = process.env.PUBLIC_URL ?? "http://localhost:3002";
  return `${base}/uploads/${folder}/${filename}`;
}
