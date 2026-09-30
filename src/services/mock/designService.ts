// services/mock/designService.ts
import {
  GenerateDesignResponse,
  GenerateImageResponse,
  EditDesignResponse,
  UndoEditResponse,
} from "../designService";

export const MOCK_DESIGN_ID = "c3e155ec-3868-487d-828c-5434a2069209";
const MOCK_IMAGE_URL =
  "https://res.cloudinary.com/mdn8fsog/image/upload/v1790502297/furniq-designs/c6xaikagiszwzxsxv4og.png";
const MOCK_EDITED_IMAGE_URL = MOCK_IMAGE_URL; // swap for a second real captured URL once you have one, so Apply visibly looks different from the original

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

export async function applyEdit(
  projectId: string,
  instruction: string,
): Promise<EditDesignResponse> {
  mockHasEditToUndo = true;
  return {
    message: "Design edited successfully",
    designId: MOCK_DESIGN_ID,
    imageUrl: MOCK_EDITED_IMAGE_URL,
    status: "edited",
  };
}

let mockHasEditToUndo = false; // simple local flag so the mock can also exercise the "nothing to undo" 400 path

export async function undoEdit(projectId: string): Promise<UndoEditResponse> {
  if (!mockHasEditToUndo) {
    const err: any = new Error("No edits to undo");
    err.response = { status: 400, data: { message: "No edits to undo" } };
    throw err;
  }
  mockHasEditToUndo = false;
  return {
    message: "Edit undone successfully",
    designId: MOCK_DESIGN_ID,
    imageUrl: MOCK_IMAGE_URL,
    status: "reverted",
  };
}
