export interface CloudinaryUploadResult {
  public_id: string;
  url: string;
  width: number;
  height: number;
  bytes: number;
}

export async function uploadToCloudinary(
  blob: Blob,
  folder = 'mppsc-notes',
  tags: string[] = []
): Promise<CloudinaryUploadResult> {
  const signRes = await fetch('/api/cloudinary/sign', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ folder, tags: tags.join(',') }),
  });

  if (!signRes.ok) {
    throw new Error('Failed to obtain Cloudinary upload signature');
  }

  const { signature, timestamp, cloud_name, api_key } = await signRes.json();

  const formData = new FormData();
  formData.append('file', blob);
  formData.append('api_key', api_key);
  formData.append('timestamp', String(timestamp));
  formData.append('signature', signature);
  formData.append('folder', folder);
  if (tags.length > 0) {
    formData.append('tags', tags.join(','));
  }

  const uploadRes = await fetch(
    `https://api.cloudinary.com/v1_1/${cloud_name}/auto/upload`,
    {
      method: 'POST',
      body: formData,
    }
  );

  if (!uploadRes.ok) {
    const errText = await uploadRes.text();
    throw new Error(`Cloudinary upload failed: ${errText}`);
  }

  const data = await uploadRes.json();
  return {
    public_id: data.public_id,
    url: data.secure_url,
    width: data.width,
    height: data.height,
    bytes: data.bytes,
  };
}
