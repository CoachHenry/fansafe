"use client";

import { useState } from "react";
import type { CreateListingInput } from "@/lib/validations/listing";

interface ListingFormProps {
  onSubmit: (data: CreateListingInput) => Promise<void>;
  isLoading?: boolean;
}

export default function ListingForm({ onSubmit, isLoading }: ListingFormProps) {
  const [formData, setFormData] = useState<Partial<CreateListingInput>>({
    userId: 1, // TODO: Get from auth context
    category: "photocard",
    currency: "USD",
    condition: "new",
    status: "active",
    shippingAvailable: true,
    images: [],
  });

  const [imageUrl, setImageUrl] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : type === "number" ? Number(value) : value,
    }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const addImage = () => {
    if (imageUrl.trim()) {
      setFormData((prev) => ({
        ...prev,
        images: [...(prev.images || []), imageUrl.trim()],
      }));
      setImageUrl("");
    }
  };

  const removeImage = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      images: prev.images?.filter((_, i) => i !== index) || [],
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    try {
      await onSubmit(formData as CreateListingInput);
    } catch (error: any) {
      if (error.details) {
        const newErrors: Record<string, string> = {};
        error.details.forEach((err: any) => {
          newErrors[err.field] = err.message;
        });
        setErrors(newErrors);
      }
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Title */}
      <div className="form-control">
        <label className="label">
          <span className="label-text font-semibold">Title *</span>
        </label>
        <input
          type="text"
          name="title"
          value={formData.title || ""}
          onChange={handleChange}
          placeholder="BTS Love Yourself Photocard"
          className={`input input-bordered w-full ${
            errors.title ? "input-error" : ""
          }`}
          required
        />
        {errors.title && (
          <label className="label">
            <span className="label-text-alt text-error">{errors.title}</span>
          </label>
        )}
      </div>

      {/* Category & Item Type */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="form-control">
          <label className="label">
            <span className="label-text font-semibold">Category *</span>
          </label>
          <select
            name="category"
            value={formData.category}
            onChange={handleChange}
            className="select select-bordered w-full"
            required
          >
            <option value="photocard">Photocard</option>
            <option value="album">Album</option>
            <option value="lightstick">Lightstick</option>
            <option value="clothing">Clothing</option>
            <option value="accessories">Accessories</option>
            <option value="poster">Poster</option>
            <option value="ticket">Ticket</option>
            <option value="other">Other</option>
          </select>
        </div>

        <div className="form-control">
          <label className="label">
            <span className="label-text font-semibold">Item Type *</span>
          </label>
          <input
            type="text"
            name="itemType"
            value={formData.itemType || ""}
            onChange={handleChange}
            placeholder="Official Photocard"
            className="input input-bordered w-full"
            required
          />
        </div>
      </div>

      {/* Description & Original Text */}
      <div className="form-control">
        <label className="label">
          <span className="label-text font-semibold">Description *</span>
        </label>
        <textarea
          name="description"
          value={formData.description || ""}
          onChange={handleChange}
          placeholder="Jungkook photocard from Love Yourself: Tear album. Mint condition with original packaging."
          className={`textarea textarea-bordered h-24 ${
            errors.description ? "textarea-error" : ""
          }`}
          required
        />
        {errors.description && (
          <label className="label">
            <span className="label-text-alt text-error">
              {errors.description}
            </span>
          </label>
        )}
      </div>

      <div className="form-control">
        <label className="label">
          <span className="label-text font-semibold">Original Text *</span>
          <span className="label-text-alt">Korean/Japanese text</span>
        </label>
        <input
          type="text"
          name="originalText"
          value={formData.originalText || ""}
          onChange={handleChange}
          placeholder="방탄소년단 러브 유어셀프 포카"
          className="input input-bordered w-full"
          required
        />
      </div>

      {/* Price & Currency */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="form-control">
          <label className="label">
            <span className="label-text font-semibold">Price *</span>
          </label>
          <input
            type="number"
            name="price"
            value={formData.price || ""}
            onChange={handleChange}
            placeholder="45"
            className={`input input-bordered w-full ${
              errors.price ? "input-error" : ""
            }`}
            required
            min="1"
          />
          {errors.price && (
            <label className="label">
              <span className="label-text-alt text-error">{errors.price}</span>
            </label>
          )}
        </div>

        <div className="form-control">
          <label className="label">
            <span className="label-text font-semibold">Currency</span>
          </label>
          <select
            name="currency"
            value={formData.currency}
            onChange={handleChange}
            className="select select-bordered w-full"
          >
            <option value="USD">USD</option>
            <option value="KRW">KRW</option>
            <option value="JPY">JPY</option>
            <option value="CNY">CNY</option>
            <option value="EUR">EUR</option>
            <option value="GBP">GBP</option>
          </select>
        </div>
      </div>

      {/* Condition & Artist */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="form-control">
          <label className="label">
            <span className="label-text font-semibold">Condition *</span>
          </label>
          <select
            name="condition"
            value={formData.condition}
            onChange={handleChange}
            className="select select-bordered w-full"
            required
          >
            <option value="new">New</option>
            <option value="like_new">Like New</option>
            <option value="good">Good</option>
            <option value="fair">Fair</option>
            <option value="poor">Poor</option>
          </select>
        </div>

        <div className="form-control">
          <label className="label">
            <span className="label-text font-semibold">Artist Name</span>
          </label>
          <input
            type="text"
            name="artistName"
            value={formData.artistName || ""}
            onChange={handleChange}
            placeholder="BTS"
            className="input input-bordered w-full"
          />
        </div>
      </div>

      {/* Images */}
      <div className="form-control">
        <label className="label">
          <span className="label-text font-semibold">Images *</span>
          <span className="label-text-alt">
            At least 1 image required
          </span>
        </label>
        <div className="join w-full">
          <input
            type="url"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            placeholder="https://example.com/image.jpg"
            className="input input-bordered join-item flex-1"
            onKeyPress={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addImage();
              }
            }}
          />
          <button
            type="button"
            onClick={addImage}
            className="btn btn-primary join-item"
          >
            Add
          </button>
        </div>
        {formData.images && formData.images.length > 0 && (
          <div className="mt-2 space-y-2">
            {formData.images.map((img, index) => (
              <div
                key={index}
                className="flex items-center gap-2 bg-base-200 p-2 rounded"
              >
                <span className="text-sm flex-1 truncate">{img}</span>
                <button
                  type="button"
                  onClick={() => removeImage(index)}
                  className="btn btn-ghost btn-xs btn-circle"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        )}
        {errors.images && (
          <label className="label">
            <span className="label-text-alt text-error">{errors.images}</span>
          </label>
        )}
      </div>

      {/* Location & Shipping */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="form-control">
          <label className="label">
            <span className="label-text font-semibold">Location</span>
          </label>
          <input
            type="text"
            name="location"
            value={formData.location || ""}
            onChange={handleChange}
            placeholder="Seoul, South Korea"
            className="input input-bordered w-full"
          />
        </div>

        <div className="form-control">
          <label className="label cursor-pointer">
            <span className="label-text font-semibold">
              Shipping Available
            </span>
            <input
              type="checkbox"
              name="shippingAvailable"
              checked={formData.shippingAvailable}
              onChange={handleChange}
              className="checkbox checkbox-primary"
            />
          </label>
        </div>
      </div>

      {/* Submit Button */}
      <div className="form-control mt-6">
        <button
          type="submit"
          className={`btn btn-primary btn-lg w-full ${
            isLoading ? "loading" : ""
          }`}
          disabled={isLoading}
        >
          {isLoading ? "Analyzing..." : "Submit & Analyze for Fraud"}
        </button>
      </div>
    </form>
  );
}
