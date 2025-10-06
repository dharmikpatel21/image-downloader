import fs from "fs";
import path from "path";
import fetch from "node-fetch";

type ImageItem = {
  id: string;
  url: string;
  metadata?: any;
  rank?: number;
  product_id?: string;
  created_at?: string;
  updated_at?: string;
  deleted_at?: string | null;
};

type ImageData = {
  images: ImageItem[];
};

async function downloadImage(url: string, folder: string): Promise<void> {
  const fileName = path.basename(url);
  const filePath = path.join(folder, fileName);

  const response = await fetch(url);
  if (!response.ok) throw new Error(`Failed to download ${url}`);

  const buffer = await response.arrayBuffer();
  fs.writeFileSync(filePath, Buffer.from(buffer));

  console.log(`✅ Downloaded: ${fileName}`);
}

async function main() {
  const jsonData: ImageData = JSON.parse(
    fs.readFileSync("images.json", "utf8")
  );
  const folder = path.resolve("./downloads");

  if (!fs.existsSync(folder)) fs.mkdirSync(folder);

  const limit = 5; // downloads 5 images at a time
  for (let i = 0; i < jsonData.images.length; i += limit) {
    const chunk = jsonData.images.slice(i, i + limit);
    await Promise.all(chunk.map((img) => downloadImage(img.url, folder)));
  }

  console.log("🎉 All images downloaded successfully!");
}

main().catch((err) => console.error("❌ Error:", err));
