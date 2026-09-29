// services/mock/mockDesignService.ts
import {
  GenerateDesignResponse,
  GenerateImageResponse,
} from "../designService";

export const MOCK_DESIGN_ID = "c3e155ec-3868-487d-828c-5434a2069209";
const MOCK_IMAGE_URL =
  "https://res.cloudinary.com/mdn8fsog/image/upload/v1790502297/furniq-designs/c6xaikagiszwzxsxv4og.png";

export async function generateDesign(
  projectId: string,
): Promise<GenerateDesignResponse> {
  return {
    message: "Design generated successfully",
    designId: MOCK_DESIGN_ID,
    status: "success",
  };
}

export async function generateImage(
  projectId: string,
): Promise<GenerateImageResponse> {
  return {
    message: "Image generated successfully",
    designId: MOCK_DESIGN_ID,
    imageUrl: MOCK_IMAGE_URL,
  };
}
