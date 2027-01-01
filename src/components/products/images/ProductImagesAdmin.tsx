"use client";

import { useRef, useState, type FormEvent } from "react";
import Image from "next/image";

import {
  useGetAdminProductImagesQuery,
  useUploadAdminProductImageMutation,
  useUpdateAdminProductImageMutation,
  useDeleteAdminProductImageMutation,
  useReorderAdminProductImagesMutation,
} from "@/features/products/api/adminProductImagesApi";

import type { AdminColor } from "@/features/catalog/types/adminCatalog.types";

interface ProductImagesAdminProps {
  productId: string;
  colors: AdminColor[];
}
/**
 * Product image management component.
 *
 * @param props - Product identifier and linked product colors.
 * @returns Product images management section.
 */
export function ProductImagesAdmin({
  productId,
  colors,
}: ProductImagesAdminProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [colorId, setColorId] = useState("");
  const [altText, setAltText] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const imagesQuery = useGetAdminProductImagesQuery({ productId });

  const [uploadImage, uploadState] = useUploadAdminProductImageMutation();
  const [updateImage, updateState] = useUpdateAdminProductImageMutation();
  const [deleteImage, deleteState] = useDeleteAdminProductImageMutation();
  const [reorderImages, reorderState] = useReorderAdminProductImagesMutation();

  /**
   * Uploads the selected image and its optional metadata.
   *
   * @param event - Upload form submission event.
   */
  async function handleUpload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);

    const file = fileInputRef.current?.files?.[0];

    if (!file) {
      setErrorMessage("Select an image first.");
      return;
    }

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      setErrorMessage("Allowed formats are JPEG, PNG, and WebP.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setErrorMessage("The image size must not exceed 5MB.");
      return;
    }

    if ((imagesQuery.data?.length ?? 0) >= 20) {
      setErrorMessage("The product has reached the maximum of 20 images.");
      return;
    }

    try {
      await uploadImage({
        productId,
        file,
        colorId: colorId || undefined,
        altText: altText.trim() || undefined,
      }).unwrap();

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      setAltText("");
      setColorId("");
    } catch {
      setErrorMessage(
        "The image could not be uploaded. Check the file and try again.",
      );
    }
  }

  /**
   * Updates the alternative text of an image.
   *
   * @param imageId - Image UUID.
   * @param nextAltText - New alternative text.
   */
  async function handleAltTextUpdate(imageId: string, nextAltText: string) {
    setErrorMessage(null);

    try {
      await updateImage({
        productId,
        imageId,
        body: { altText: nextAltText.trim() || null },
      }).unwrap();
    } catch {
      setErrorMessage("The image alt text could not be updated.");
    }
  }

  /**
   * Deletes a product image.
   *
   * @param imageId - Image UUID.
   */
  async function handleDelete(imageId: string) {
    setErrorMessage(null);

    try {
      await deleteImage({ productId, imageId }).unwrap();
    } catch {
      setErrorMessage(
        "The image could not be deleted. It may be the last image of an active product.",
      );
    }
  }

  /**
   * Moves an image one position within its own color group.
   *
   * @param imageId - Image UUID to move.
   * @param direction - Direction of movement.
   */
  async function handleMove(imageId: string, direction: "up" | "down") {
    const images = imagesQuery.data ?? [];
    const selectedImage = images.find((image) => image.id === imageId);

    if (!selectedImage) {
      return;
    }

    const groupImages = images
      .filter((image) => image.colorId === selectedImage.colorId)
      .sort((a, b) => a.sortOrder - b.sortOrder);

    const currentIndex = groupImages.findIndex((image) => image.id === imageId);

    const targetIndex =
      direction === "up" ? currentIndex - 1 : currentIndex + 1;

    if (targetIndex < 0 || targetIndex >= groupImages.length) {
      return;
    }

    const reordered = [...groupImages];
    [reordered[currentIndex], reordered[targetIndex]] = [
      reordered[targetIndex],
      reordered[currentIndex],
    ];

    try {
      await reorderImages({
        productId,
        body: {
          colorId: selectedImage.colorId,
          imageIds: reordered.map((image) => image.id),
        },
      }).unwrap();
    } catch {
      setErrorMessage("The image order could not be changed.");
    }
  }

  const images = [...(imagesQuery.data ?? [])].sort(
    (a, b) => a.sortOrder - b.sortOrder,
  );

  return (
    <section className="space-y-5 rounded-xl border border-[#E8D8C3] bg-white p-5">
      <div>
        <h2 className="text-lg font-semibold text-[#4B3621]">Product images</h2>
        <p className="mt-1 text-sm text-[#806B56]">
          {images.length} of 20 images
        </p>
      </div>

      <form
        className="grid gap-3 rounded-lg bg-[#F8F4ED] p-4 md:grid-cols-2"
        onSubmit={handleUpload}
      >
        <label className="space-y-1 text-sm text-[#4B3621]">
          <span>Image file *</span>
          <input
            accept="image/jpeg,image/png,image/webp"
            className="block w-full text-sm"
            ref={fileInputRef}
            required
            type="file"
          />
          <span className="text-xs text-[#806B56]">
            JPEG, PNG, or WebP, up to 5MB.
          </span>
        </label>

        <label className="space-y-1 text-sm text-[#4B3621]">
          <span>Color linked to the image</span>
          <select
            className="w-full rounded-md border border-[#D6B58A] bg-white px-3 py-2"
            onChange={(event) => setColorId(event.target.value)}
            value={colorId}
          >
            <option value="">General product image</option>
            {colors.map((color) => (
              <option key={color.id} value={color.id}>
                {color.name}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-1 text-sm text-[#4B3621] md:col-span-2">
          <span>Alt text</span>
          <input
            className="w-full rounded-md border border-[#D6B58A] bg-white px-3 py-2"
            onChange={(event) => setAltText(event.target.value)}
            value={altText}
          />
        </label>

        <div className="md:col-span-2">
          <button
            className="rounded-md bg-[#4B3621] px-4 py-2 text-sm text-white disabled:opacity-50"
            disabled={uploadState.isLoading || images.length >= 20}
            type="submit"
          >
            {uploadState.isLoading ? "Uploading..." : "Upload image"}
          </button>
        </div>
      </form>

      {errorMessage && (
        <p
          className="rounded-md bg-red-50 p-3 text-sm text-red-700"
          role="alert"
        >
          {errorMessage}
        </p>
      )}

      {imagesQuery.isLoading && (
        <p className="text-sm text-[#806B56]">Loading images...</p>
      )}

      {imagesQuery.isError && (
        <p className="text-sm text-red-700" role="alert">
          The product images could not be loaded.
        </p>
      )}

      {!imagesQuery.isLoading && images.length === 0 && (
        <p className="py-5 text-center text-sm text-[#806B56]">
          This product has no images.
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {images.map((image) => {
          const groupImages = images
            .filter((item) => item.colorId === image.colorId)
            .sort((a, b) => a.sortOrder - b.sortOrder);

          const index = groupImages.findIndex((item) => item.id === image.id);

          return (
            <article
              className="overflow-hidden rounded-lg border border-[#E8D8C3]"
              key={image.id}
            >
              <div className="relative aspect-square bg-[#F8F4ED]">
                <Image
                  alt={image.altText ?? "Product image"}
                  className="object-contain"
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  src={image.url}
                  unoptimized
                />
              </div>

              <div className="space-y-3 p-3">
                <p className="text-xs text-[#806B56]">
                  {image.colorId
                    ? (colors.find((color) => color.id === image.colorId)
                        ?.name ?? "Unknown color")
                    : "General image"}
                </p>

                <label className="block space-y-1 text-xs text-[#4B3621]">
                  <span>Alt text</span>
                  <input
                    className="w-full rounded border border-[#D6B58A] px-2 py-1.5"
                    defaultValue={image.altText ?? ""}
                    key={`${image.id}-${image.altText ?? ""}`}
                    onBlur={(event) => {
                      if (event.target.value !== (image.altText ?? "")) {
                        void handleAltTextUpdate(image.id, event.target.value);
                      }
                    }}
                  />
                </label>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex gap-2">
                    <button
                      className="rounded border border-[#D6B58A] px-2 py-1 text-xs disabled:opacity-40"
                      disabled={index === 0 || reorderState.isLoading}
                      onClick={() => void handleMove(image.id, "up")}
                      type="button"
                    >
                      Move up
                    </button>

                    <button
                      className="rounded border border-[#D6B58A] px-2 py-1 text-xs disabled:opacity-40"
                      disabled={
                        index === groupImages.length - 1 ||
                        reorderState.isLoading
                      }
                      onClick={() => void handleMove(image.id, "down")}
                      type="button"
                    >
                      Move down
                    </button>
                  </div>

                  <button
                    className="text-xs text-red-700 hover:underline disabled:opacity-40"
                    disabled={deleteState.isLoading || updateState.isLoading}
                    onClick={() => {
                      if (window.confirm("Do you want to delete this image?")) {
                        void handleDelete(image.id);
                      }
                    }}
                    type="button"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
