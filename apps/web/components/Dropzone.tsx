'use client';

import { useId, useState } from 'react';
import type { DragEvent } from 'react';

type Props = {
  name: string;
  title: string;
  hint?: string;
  preview: string | null;
  small?: boolean;
  required?: boolean;
  onFile: (file: File | null) => void;
  onError: (message: string) => void;
};

const OK = ['image/jpeg', 'image/png', 'image/webp'];
const MAX = 10 * 1024 * 1024;

export function validateImage(file: File): string | null {
  if (!OK.includes(file.type)) return 'فقط تصاویر JPG، PNG و WebP پذیرفته می‌شوند.';
  if (file.size > MAX) return 'حجم تصویر نباید بیشتر از ۱۰ مگابایت باشد.';
  return null;
}

export function Dropzone({ name, title, hint, preview, small, required, onFile, onError }: Props) {
  const id = useId();
  const [over, setOver] = useState(false);

  const take = (file: File | undefined) => {
    if (!file) return;
    const problem = validateImage(file);
    if (problem) return onError(problem);
    onFile(file);
  };

  const onDrop = (e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setOver(false);
    take(e.dataTransfer.files?.[0]);
  };

  return (
    <label
      htmlFor={id}
      className={`dropzone${small ? ' dropzone-small' : ''}`}
      data-over={over}
      data-has-image={Boolean(preview)}
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={onDrop}
    >
      <input
        id={id}
        name={name}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        required={required && !preview}
        onChange={(e) => {
          take(e.target.files?.[0]);
          e.target.value = '';
        }}
      />
      {preview ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={preview} alt="" />
          <span className="dropzone-change">تغییر تصویر</span>
        </>
      ) : (
        <span className="dropzone-copy">
          <span className="dropzone-title">{title}</span>
          <span className="hint">{hint}</span>
        </span>
      )}
    </label>
  );
}
