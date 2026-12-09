'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { X, Check, RotateCw, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useDialogBehavior } from '@/lib/use-dialog';

interface ImageCropperModalProps {
    file: File | null;
    aspectRatio?: number;
    onCropComplete: (croppedFile: File) => void;
    onCancel: () => void;
}

interface CropRect {
    x: number; // 0..1 normalized
    y: number; // 0..1 normalized
    width: number; // 0..1 normalized
    height: number; // 0..1 normalized
}

type DragHandle = 'move' | 'nw' | 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w';

interface DragSession {
    handle: DragHandle;
    pointerId: number;
    startClientX: number;
    startClientY: number;
    stageWidth: number;
    stageHeight: number;
    startPx: { x: number; y: number; width: number; height: number };
    lockedRatio: number | null;
}

const MIN_CROP_PX = 32;
const MAX_OUTPUT_DIMENSION = 1600;

const RATIO_PRESETS: Array<{ label: string; value: number | null }> = [
    { label: 'Free', value: null },
    { label: '1:1', value: 1 },
    { label: '4:3', value: 4 / 3 },
    { label: '16:9', value: 16 / 9 },
    { label: '3:4', value: 3 / 4 },
];

const HANDLE_CURSORS: Record<Exclude<DragHandle, 'move'>, string> = {
    nw: 'cursor-nwse-resize',
    n: 'cursor-ns-resize',
    ne: 'cursor-nesw-resize',
    e: 'cursor-ew-resize',
    se: 'cursor-nwse-resize',
    s: 'cursor-ns-resize',
    sw: 'cursor-nesw-resize',
    w: 'cursor-ew-resize',
};

function clamp(val: number, min: number, max: number): number {
    return Math.min(Math.max(val, min), max);
}

/**
 * Computes a centered initial crop rectangle inside the image.
 * When `ratio` is provided, fits the largest centered box matching that ratio (at ~90% span).
 */
function computeInitialCrop(imgW: number, imgH: number, ratio: number | null): CropRect {
    if (!imgW || !imgH || !ratio) {
        return { x: 0, y: 0, width: 1, height: 1 };
    }
    const imgRatio = imgW / imgH;
    let fracW: number;
    let fracH: number;
    if (imgRatio > ratio) {
        fracH = 1;
        fracW = (fracH * imgH * ratio) / imgW;
    } else {
        fracW = 1;
        fracH = (fracW * imgW) / (ratio * imgH);
    }
    fracW = clamp(fracW, 0.1, 1);
    fracH = clamp(fracH, 0.1, 1);
    return {
        x: (1 - fracW) / 2,
        y: (1 - fracH) / 2,
        width: fracW,
        height: fracH,
    };
}

function toBlobPromise(
    canvas: HTMLCanvasElement,
    mimeType: string,
    quality: number
): Promise<Blob | null> {
    return new Promise((resolve) => {
        try {
            canvas.toBlob((blob) => resolve(blob), mimeType, quality);
        } catch {
            resolve(null);
        }
    });
}

function renderRotatedCanvas(img: HTMLImageElement, rotation: number): HTMLCanvasElement {
    const srcW = img.naturalWidth || img.width;
    const srcH = img.naturalHeight || img.height;
    const swap = rotation === 90 || rotation === 270;
    const canvas = document.createElement('canvas');
    canvas.width = swap ? srcH : srcW;
    canvas.height = swap ? srcW : srcH;
    const ctx = canvas.getContext('2d');
    if (ctx) {
        ctx.translate(canvas.width / 2, canvas.height / 2);
        ctx.rotate((rotation * Math.PI) / 180);
        ctx.drawImage(img, -srcW / 2, -srcH / 2, srcW, srcH);
    }
    return canvas;
}

export function ImageCropperModal({
    file,
    aspectRatio,
    onCropComplete,
    onCancel,
}: ImageCropperModalProps) {
    // Start in Free (custom rectangle) mode while using passed aspectRatio as initial framing hint.
    const [lockedRatio, setLockedRatio] = useState<number | null>(null);
    const [rotation, setRotation] = useState(0);
    const [crop, setCrop] = useState<CropRect>({ x: 0.05, y: 0.05, width: 0.9, height: 0.9 });
    const [previewInfo, setPreviewInfo] = useState<{
        url: string;
        naturalWidth: number;
        naturalHeight: number;
    } | null>(null);
    const [containerSize, setContainerSize] = useState<{ width: number; height: number }>({
        width: 560,
        height: 360,
    });
    const [savingCrop, setSavingCrop] = useState(false);

    const dialogRef = useRef<HTMLDivElement | null>(null);
    const stageContainerRef = useRef<HTMLDivElement | null>(null);
    const stageRef = useRef<HTMLDivElement | null>(null);
    const baseImageRef = useRef<HTMLImageElement | null>(null);
    const rotatedCanvasRef = useRef<HTMLCanvasElement | null>(null);
    const dragRef = useRef<DragSession | null>(null);
    const lockedRatioRef = useRef<number | null>(null);

    useEffect(() => {
        lockedRatioRef.current = lockedRatio;
    }, [lockedRatio]);

    const isOpen = Boolean(file);
    useDialogBehavior(isOpen, onCancel, dialogRef);

    // Measure available crop stage dimensions so the image fills cleanly with 1:1 overlay alignment.
    useEffect(() => {
        const el = stageContainerRef.current;
        if (!el) return;
        const update = () => {
            const rect = el.getBoundingClientRect();
            const availW = Math.max(180, Math.floor(rect.width - 24));
            const availH = Math.max(180, Math.floor(rect.height - 24));
            setContainerSize((prev) =>
                prev.width === availW && prev.height === availH ? prev : { width: availW, height: availH }
            );
        };
        update();
        if (typeof ResizeObserver === 'undefined') return;
        const observer = new ResizeObserver(update);
        observer.observe(el);
        return () => observer.disconnect();
    }, [isOpen]);

    // Load original image and build orientation-accurate preview URL when file or rotation changes.
    useEffect(() => {
        if (!file) {
            baseImageRef.current = null;
            rotatedCanvasRef.current = null;
            return;
        }

        let cancelled = false;
        let activeObjectUrl: string | null = null;
        const originalUrl = URL.createObjectURL(file);

        const img = new Image();
        img.onload = async () => {
            if (cancelled) return;
            baseImageRef.current = img;

            if (rotation === 0) {
                rotatedCanvasRef.current = null;
                const w = img.naturalWidth || img.width;
                const h = img.naturalHeight || img.height;
                activeObjectUrl = originalUrl;
                setPreviewInfo({ url: originalUrl, naturalWidth: w, naturalHeight: h });
                setCrop(computeInitialCrop(w, h, lockedRatioRef.current));
                return;
            }

            const rotatedCanvas = renderRotatedCanvas(img, rotation);
            rotatedCanvasRef.current = rotatedCanvas;
            const blob =
                (await toBlobPromise(rotatedCanvas, 'image/webp', 0.92)) ??
                (await toBlobPromise(rotatedCanvas, 'image/jpeg', 0.92));

            if (cancelled) return;

            if (blob) {
                const rotUrl = URL.createObjectURL(blob);
                URL.revokeObjectURL(originalUrl);
                activeObjectUrl = rotUrl;
                setPreviewInfo({
                    url: rotUrl,
                    naturalWidth: rotatedCanvas.width,
                    naturalHeight: rotatedCanvas.height,
                });
                setCrop(
                    computeInitialCrop(
                        rotatedCanvas.width,
                        rotatedCanvas.height,
                        lockedRatioRef.current
                    )
                );
            } else {
                activeObjectUrl = originalUrl;
                setPreviewInfo({
                    url: originalUrl,
                    naturalWidth: img.naturalWidth,
                    naturalHeight: img.naturalHeight,
                });
            }
        };
        img.onerror = () => {
            if (!cancelled) setPreviewInfo(null);
        };
        img.src = originalUrl;

        return () => {
            cancelled = true;
            if (activeObjectUrl) URL.revokeObjectURL(activeObjectUrl);
            else URL.revokeObjectURL(originalUrl);
        };
    }, [file, rotation, aspectRatio]);

    const applyPresetRatio = useCallback(
        (nextRatio: number | null) => {
            setLockedRatio(nextRatio);
            if (!previewInfo) return;
            if (nextRatio === null) return;

            // Reframe current crop center around the newly selected aspect ratio cleanly inside image bounds.
            setCrop((prev) => {
                const { naturalWidth: imgW, naturalHeight: imgH } = previewInfo;
                if (!imgW || !imgH) return prev;
                const centerX = (prev.x + prev.width / 2) * imgW;
                const centerY = (prev.y + prev.height / 2) * imgH;
                const prevPxW = prev.width * imgW;
                const prevPxH = prev.height * imgH;

                let newPxW = prevPxW;
                let newPxH = newPxW / nextRatio;
                if (newPxH > imgH) {
                    newPxH = Math.min(prevPxH, imgH);
                    newPxW = newPxH * nextRatio;
                }
                if (newPxW > imgW) {
                    newPxW = imgW;
                    newPxH = newPxW / nextRatio;
                }
                if (newPxW < imgW * 0.1 || newPxH < imgH * 0.1) {
                    return computeInitialCrop(imgW, imgH, nextRatio);
                }

                const nx = clamp((centerX - newPxW / 2) / imgW, 0, 1 - newPxW / imgW);
                const ny = clamp((centerY - newPxH / 2) / imgH, 0, 1 - newPxH / imgH);
                return { x: nx, y: ny, width: newPxW / imgW, height: newPxH / imgH };
            });
        },
        [previewInfo]
    );

    const handleResetCrop = useCallback(() => {
        if (!previewInfo) return;
        setLockedRatio(null);
        setCrop({ x: 0, y: 0, width: 1, height: 1 });
    }, [previewInfo]);

    const handleDragStart = (handle: DragHandle, e: React.PointerEvent<HTMLElement>) => {
        if (!stageRef.current) return;
        e.preventDefault();
        e.stopPropagation();

        const rect = stageRef.current.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return;

        e.currentTarget.setPointerCapture(e.pointerId);
        dragRef.current = {
            handle,
            pointerId: e.pointerId,
            startClientX: e.clientX,
            startClientY: e.clientY,
            stageWidth: rect.width,
            stageHeight: rect.height,
            startPx: {
                x: crop.x * rect.width,
                y: crop.y * rect.height,
                width: crop.width * rect.width,
                height: crop.height * rect.height,
            },
            lockedRatio,
        };
    };

    const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
        const drag = dragRef.current;
        if (!drag || drag.pointerId !== e.pointerId) return;

        const dx = e.clientX - drag.startClientX;
        const dy = e.clientY - drag.startClientY;
        const { stageWidth: W, stageHeight: H, startPx, handle, lockedRatio: ratio } = drag;

        if (handle === 'move') {
            const nx = clamp(startPx.x + dx, 0, W - startPx.width);
            const ny = clamp(startPx.y + dy, 0, H - startPx.height);
            setCrop({
                x: nx / W,
                y: ny / H,
                width: startPx.width / W,
                height: startPx.height / H,
            });
            return;
        }

        const startRight = startPx.x + startPx.width;
        const startBottom = startPx.y + startPx.height;

        if (ratio === null) {
            let left = startPx.x;
            let top = startPx.y;
            let right = startRight;
            let bottom = startBottom;

            if (handle.includes('w')) left = clamp(startPx.x + dx, 0, right - MIN_CROP_PX);
            if (handle.includes('e')) right = clamp(startRight + dx, left + MIN_CROP_PX, W);
            if (handle.includes('n')) top = clamp(startPx.y + dy, 0, bottom - MIN_CROP_PX);
            if (handle.includes('s')) bottom = clamp(startBottom + dy, top + MIN_CROP_PX, H);

            setCrop({
                x: left / W,
                y: top / H,
                width: (right - left) / W,
                height: (bottom - top) / H,
            });
            return;
        }

        // Aspect-locked 8-handle resize in stage pixel coordinates
        const minW = Math.max(MIN_CROP_PX, MIN_CROP_PX * ratio);
        const minH = Math.max(MIN_CROP_PX, MIN_CROP_PX / ratio);
        let left = startPx.x;
        let top = startPx.y;
        let newW = startPx.width;
        let newH = startPx.height;

        if (handle === 'se') {
            const delta = Math.abs(dx) >= Math.abs(dy * ratio) ? dx : dy * ratio;
            const maxW = Math.min(W - startPx.x, (H - startPx.y) * ratio);
            newW = clamp(startPx.width + delta, minW, maxW);
            newH = newW / ratio;
        } else if (handle === 'sw') {
            const delta = Math.abs(dx) >= Math.abs(dy * ratio) ? -dx : dy * ratio;
            const maxW = Math.min(startRight, (H - startPx.y) * ratio);
            newW = clamp(startPx.width + delta, minW, maxW);
            newH = newW / ratio;
            left = startRight - newW;
        } else if (handle === 'ne') {
            const delta = Math.abs(dx) >= Math.abs(dy * ratio) ? dx : -dy * ratio;
            const maxW = Math.min(W - startPx.x, startBottom * ratio);
            newW = clamp(startPx.width + delta, minW, maxW);
            newH = newW / ratio;
            top = startBottom - newH;
        } else if (handle === 'nw') {
            const delta = Math.abs(dx) >= Math.abs(dy * ratio) ? -dx : -dy * ratio;
            const maxW = Math.min(startRight, startBottom * ratio);
            newW = clamp(startPx.width + delta, minW, maxW);
            newH = newW / ratio;
            left = startRight - newW;
            top = startBottom - newH;
        } else if (handle === 'e') {
            const centerY = startPx.y + startPx.height / 2;
            const maxW = Math.min(W - startPx.x, H * ratio);
            newW = clamp(startPx.width + dx, minW, maxW);
            newH = newW / ratio;
            top = clamp(centerY - newH / 2, 0, H - newH);
        } else if (handle === 'w') {
            const centerY = startPx.y + startPx.height / 2;
            const maxW = Math.min(startRight, H * ratio);
            newW = clamp(startPx.width - dx, minW, maxW);
            newH = newW / ratio;
            left = startRight - newW;
            top = clamp(centerY - newH / 2, 0, H - newH);
        } else if (handle === 's') {
            const centerX = startPx.x + startPx.width / 2;
            const maxH = Math.min(H - startPx.y, W / ratio);
            newH = clamp(startPx.height + dy, minH, maxH);
            newW = newH * ratio;
            left = clamp(centerX - newW / 2, 0, W - newW);
        } else if (handle === 'n') {
            const centerX = startPx.x + startPx.width / 2;
            const maxH = Math.min(startBottom, W / ratio);
            newH = clamp(startPx.height - dy, minH, maxH);
            newW = newH * ratio;
            left = clamp(centerX - newW / 2, 0, W - newW);
            top = startBottom - newH;
        }

        setCrop({
            x: left / W,
            y: top / H,
            width: newW / W,
            height: newH / H,
        });
    };

    const endDrag = (e: React.PointerEvent<HTMLElement>) => {
        const drag = dragRef.current;
        if (!drag || drag.pointerId !== e.pointerId) return;
        dragRef.current = null;
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
            e.currentTarget.releasePointerCapture(e.pointerId);
        }
    };

    const handleCrop = async () => {
        if (!file || !previewInfo || savingCrop) return;
        const source: HTMLImageElement | HTMLCanvasElement | null =
            rotation === 0 ? baseImageRef.current : rotatedCanvasRef.current;
        if (!source) return;

        setSavingCrop(true);
        try {
            const { naturalWidth: fullW, naturalHeight: fullH } = previewInfo;
            const sx = clamp(Math.round(crop.x * fullW), 0, fullW - 1);
            const sy = clamp(Math.round(crop.y * fullH), 0, fullH - 1);
            const sw = clamp(Math.round(crop.width * fullW), 1, fullW - sx);
            const sh = clamp(Math.round(crop.height * fullH), 1, fullH - sy);

            const scale = Math.min(1, MAX_OUTPUT_DIMENSION / Math.max(sw, sh));
            const outW = Math.max(1, Math.round(sw * scale));
            const outH = Math.max(1, Math.round(sh * scale));

            const outCanvas = document.createElement('canvas');
            outCanvas.width = outW;
            outCanvas.height = outH;
            const ctx = outCanvas.getContext('2d');
            if (!ctx) return;

            ctx.drawImage(source, sx, sy, sw, sh, 0, 0, outW, outH);

            let outType = 'image/webp';
            let blob = await toBlobPromise(outCanvas, 'image/webp', 0.88);
            if (!blob || blob.type !== 'image/webp') {
                outType = 'image/jpeg';
                blob = await toBlobPromise(outCanvas, 'image/jpeg', 0.9);
            }

            if (blob) {
                const ext = outType === 'image/webp' ? 'webp' : 'jpg';
                const baseName = file.name.replace(/\.[^/.]+$/, '');
                const croppedFile = new File([blob], `${baseName}_cropped.${ext}`, {
                    type: outType,
                    lastModified: Date.now(),
                });
                onCropComplete(croppedFile);
            }
        } finally {
            setSavingCrop(false);
        }
    };

    if (!file) return null;

    const cropPxW = previewInfo ? Math.max(1, Math.round(crop.width * previewInfo.naturalWidth)) : 0;
    const cropPxH = previewInfo ? Math.max(1, Math.round(crop.height * previewInfo.naturalHeight)) : 0;

    let stageW = 0;
    let stageH = 0;
    if (previewInfo && previewInfo.naturalWidth > 0 && previewInfo.naturalHeight > 0) {
        const fitScale = Math.min(
            containerSize.width / previewInfo.naturalWidth,
            containerSize.height / previewInfo.naturalHeight,
            2
        );
        stageW = Math.max(120, Math.floor(previewInfo.naturalWidth * fitScale));
        stageH = Math.max(120, Math.floor(previewInfo.naturalHeight * fitScale));
    }

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-label="Crop and adjust image"
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md overscroll-contain"
        >
            <div
                ref={dialogRef}
                tabIndex={-1}
                className="relative w-full max-w-2xl p-5 sm:p-6 rounded-[2rem] border border-white/10 bg-[#0a0a0a] text-white space-y-4 shadow-2xl max-h-[92dvh] flex flex-col"
            >
                {/* Header */}
                <div className="flex items-center justify-between pb-3 border-b border-white/10 shrink-0">
                    <div>
                        <h3 className="text-lg font-bold">Crop &amp; Frame Image</h3>
                        <p className="text-xs text-zinc-400">Drag box corners or edges to resize; drag inside to move</p>
                    </div>
                    <button
                        type="button"
                        onClick={onCancel}
                        aria-label="Cancel and close cropper"
                        className="p-2 text-zinc-400 hover:text-white rounded-full min-w-[44px] min-h-[44px] flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    >
                        <X size={18} aria-hidden="true" />
                    </button>
                </div>

                {/* Aspect Ratio & Transform Controls */}
                <div className="flex flex-wrap items-center justify-between gap-2 shrink-0">
                    <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Aspect ratio presets">
                        {RATIO_PRESETS.map((preset) => {
                            const isSelected =
                                preset.value === null
                                    ? lockedRatio === null
                                    : lockedRatio !== null && Math.abs(lockedRatio - preset.value) < 0.01;
                            const isRecommended =
                                aspectRatio !== undefined &&
                                preset.value !== null &&
                                Math.abs(aspectRatio - preset.value) < 0.01;
                            return (
                                <button
                                    key={preset.label}
                                    type="button"
                                    onClick={() => applyPresetRatio(preset.value)}
                                    aria-pressed={isSelected}
                                    className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors min-h-[34px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                                        isSelected
                                            ? 'bg-primary text-primary-foreground shadow-sm'
                                            : 'bg-white/5 hover:bg-white/15 text-zinc-300 border border-white/10'
                                    }`}
                                >
                                    {preset.label}
                                    {isRecommended && !isSelected ? ' • Rec' : ''}
                                </button>
                            );
                        })}
                    </div>

                    <div className="flex items-center gap-1.5">
                        <button
                            type="button"
                            onClick={handleResetCrop}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-white/5 hover:bg-white/15 text-zinc-300 border border-white/10 min-h-[34px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                            title="Reset selection rectangle"
                        >
                            <RotateCcw size={13} aria-hidden="true" /> Reset
                        </button>
                        <button
                            type="button"
                            onClick={() => setRotation((prev) => (prev + 90) % 360)}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-white/5 hover:bg-white/15 text-zinc-300 border border-white/10 min-h-[34px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                            title="Rotate 90 degrees clockwise"
                        >
                            <RotateCw size={13} aria-hidden="true" /> Rotate
                        </button>
                    </div>
                </div>

                {/* Full-Image Rectangular Box Stage */}
                <div
                    ref={stageContainerRef}
                    className="relative flex-1 min-h-[280px] h-[52dvh] max-h-[440px] rounded-2xl bg-black/70 border border-white/10 p-3 flex items-center justify-center overflow-hidden select-none"
                >
                    <div
                        className="absolute inset-0 bg-[radial-gradient(#333_1px,transparent_1px)] [background-size:16px_16px] opacity-25 pointer-events-none"
                        aria-hidden="true"
                    />

                    {previewInfo && stageW > 0 && stageH > 0 ? (
                        <div
                            ref={stageRef}
                            className="relative overflow-visible touch-none select-none shadow-xl shrink-0"
                            style={{
                                width: `${stageW}px`,
                                height: `${stageH}px`,
                            }}
                        >
                            {/* Clipped Image Layer */}
                            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                    src={previewInfo.url}
                                    alt="Upload preview for rectangular cropping"
                                    draggable={false}
                                    className="block w-full h-full object-contain pointer-events-none select-none"
                                />
                            </div>

                            {/* Clipped Dim Mask Outside Crop Box */}
                            <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
                                <div
                                    style={{
                                        left: `${crop.x * 100}%`,
                                        top: `${crop.y * 100}%`,
                                        width: `${crop.width * 100}%`,
                                        height: `${crop.height * 100}%`,
                                        boxShadow: '0 0 0 9999px rgba(0, 0, 0, 0.62)',
                                    }}
                                    className="absolute"
                                />
                            </div>

                            {/* Interactive Selection Rectangle */}
                            <div
                                onPointerDown={(e) => handleDragStart('move', e)}
                                onPointerMove={handlePointerMove}
                                onPointerUp={endDrag}
                                onPointerCancel={endDrag}
                                style={{
                                    left: `${crop.x * 100}%`,
                                    top: `${crop.y * 100}%`,
                                    width: `${crop.width * 100}%`,
                                    height: `${crop.height * 100}%`,
                                }}
                                className="absolute border-2 border-white cursor-move touch-none z-10"
                            >
                                {/* Rule-of-thirds gridlines */}
                                <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
                                    <div className="absolute left-1/3 top-0 bottom-0 w-px bg-white/25" />
                                    <div className="absolute left-2/3 top-0 bottom-0 w-px bg-white/25" />
                                    <div className="absolute top-1/3 left-0 right-0 h-px bg-white/25" />
                                    <div className="absolute top-2/3 left-0 right-0 h-px bg-white/25" />
                                </div>

                                {/* Corner handles (generous touch/click target with crisp white bracket) */}
                                {(
                                    [
                                        { h: 'nw', pos: '-top-3 -left-3', dot: 'top-2 left-2 border-t-[3px] border-l-[3px]' },
                                        { h: 'ne', pos: '-top-3 -right-3', dot: 'top-2 right-2 border-t-[3px] border-r-[3px]' },
                                        { h: 'sw', pos: '-bottom-3 -left-3', dot: 'bottom-2 left-2 border-b-[3px] border-l-[3px]' },
                                        { h: 'se', pos: '-bottom-3 -right-3', dot: 'bottom-2 right-2 border-b-[3px] border-r-[3px]' },
                                    ] as const
                                ).map(({ h, pos, dot }) => (
                                    <div
                                        key={h}
                                        onPointerDown={(e) => handleDragStart(h, e)}
                                        onPointerMove={handlePointerMove}
                                        onPointerUp={endDrag}
                                        onPointerCancel={endDrag}
                                        className={`absolute ${pos} w-7 h-7 z-20 touch-none ${HANDLE_CURSORS[h]}`}
                                        aria-label={`Resize ${h.toUpperCase()} corner`}
                                    >
                                        <span className={`absolute w-3.5 h-3.5 border-white pointer-events-none ${dot}`} />
                                    </div>
                                ))}

                                {/* Edge handles */}
                                {(
                                    [
                                        { h: 'n', box: '-top-2.5 left-4 right-4 h-5', bar: 'top-2 left-1/2 -translate-x-1/2 w-8 h-1' },
                                        { h: 's', box: '-bottom-2.5 left-4 right-4 h-5', bar: 'bottom-2 left-1/2 -translate-x-1/2 w-8 h-1' },
                                        { h: 'w', box: '-left-2.5 top-4 bottom-4 w-5', bar: 'left-2 top-1/2 -translate-y-1/2 w-1 h-8' },
                                        { h: 'e', box: '-right-2.5 top-4 bottom-4 w-5', bar: 'right-2 top-1/2 -translate-y-1/2 w-1 h-8' },
                                    ] as const
                                ).map(({ h, box, bar }) => (
                                    <div
                                        key={h}
                                        onPointerDown={(e) => handleDragStart(h, e)}
                                        onPointerMove={handlePointerMove}
                                        onPointerUp={endDrag}
                                        onPointerCancel={endDrag}
                                        className={`absolute ${box} z-10 touch-none ${HANDLE_CURSORS[h]}`}
                                        aria-label={`Resize ${h.toUpperCase()} edge`}
                                    >
                                        <span className={`absolute rounded-full bg-white/95 shadow pointer-events-none ${bar}`} />
                                    </div>
                                ))}
                            </div>
                        </div>
                    ) : (
                        <div className="flex items-center gap-2 text-xs text-zinc-400">
                            <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                            Loading preview…
                        </div>
                    )}
                </div>

                {/* Footer Info & Actions */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-1 shrink-0">
                    <div className="text-xs text-zinc-400 tabular-nums">
                        {previewInfo
                            ? `Crop: ${cropPxW} × ${cropPxH} px (${lockedRatio === null ? 'Custom' : RATIO_PRESETS.find((p) => p.value !== null && Math.abs(p.value - lockedRatio) < 0.01)?.label ?? 'Locked'})`
                            : 'Preparing image…'}
                    </div>
                    <div className="flex items-center gap-3 ml-auto">
                        <Button type="button" variant="outline" onClick={onCancel} className="rounded-xl">
                            Cancel
                        </Button>
                        <Button
                            type="button"
                            variant="neon"
                            disabled={!previewInfo || savingCrop}
                            onClick={() => void handleCrop()}
                            className="rounded-xl font-bold gap-2"
                        >
                            <Check size={16} aria-hidden="true" />
                            {savingCrop ? 'Cropping…' : 'Crop & Save'}
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}
