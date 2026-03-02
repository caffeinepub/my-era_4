import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useCallback, useEffect, useRef, useState } from "react";
import type { VisionItem } from "../types";
import { getVisionBoard, saveVisionBoard } from "../utils/storage";

const MIN_SIZE = 80;
const DEFAULT_IMG_SIZE = 240;
const DEFAULT_TEXT_SIZE = 200;

export default function VisionBoard() {
  const [items, setItems] = useState<VisionItem[]>(() => getVisionBoard());
  const [quoteDialogOpen, setQuoteDialogOpen] = useState(false);
  const [quoteText, setQuoteText] = useState("");
  const [quoteFontSize, setQuoteFontSize] = useState(18);
  const [quoteColor, setQuoteColor] = useState("#1a1a2e");

  const fileInputRef = useRef<HTMLInputElement>(null);
  const boardRef = useRef<HTMLDivElement>(null);

  // Drag state
  const dragRef = useRef<{
    id: string;
    type: "move" | "resize";
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    origW: number;
    origH: number;
  } | null>(null);

  const persist = useCallback((updated: VisionItem[]) => {
    setItems(updated);
    saveVisionBoard(updated);
  }, []);

  const bringToFront = useCallback((id: string) => {
    setItems((prev) => {
      const maxZ = Math.max(0, ...prev.map((i) => i.zIndex));
      const updated = prev.map((item) =>
        item.id === id ? { ...item, zIndex: maxZ + 1 } : item,
      );
      saveVisionBoard(updated);
      return updated;
    });
  }, []);

  const deleteItem = useCallback((id: string) => {
    setItems((prev) => {
      const updated = prev.filter((i) => i.id !== id);
      saveVisionBoard(updated);
      return updated;
    });
  }, []);

  // Mouse event handlers
  const handleMouseDown = useCallback(
    (e: React.MouseEvent, id: string, type: "move" | "resize") => {
      e.preventDefault();
      e.stopPropagation();

      const item = items.find((i) => i.id === id);
      if (!item) return;

      bringToFront(id);

      dragRef.current = {
        id,
        type,
        startX: e.clientX,
        startY: e.clientY,
        origX: item.x,
        origY: item.y,
        origW: item.width,
        origH: item.height,
      };
    },
    [items, bringToFront],
  );

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      if (!dragRef.current || !boardRef.current) return;
      const { id, type, startX, startY, origX, origY, origW, origH } =
        dragRef.current;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;

      setItems((prev) => {
        const updated = prev.map((item) => {
          if (item.id !== id) return item;
          if (type === "move") {
            return {
              ...item,
              x: Math.max(0, origX + dx),
              y: Math.max(0, origY + dy),
            };
          }
          return {
            ...item,
            width: Math.max(MIN_SIZE, origW + dx),
            height: Math.max(MIN_SIZE, origH + dy),
          };
        });
        return updated;
      });
    };

    const onUp = () => {
      if (dragRef.current) {
        // persist final position
        setItems((prev) => {
          saveVisionBoard(prev);
          return prev;
        });
        dragRef.current = null;
      }
    };

    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
  }, []);

  // Touch support
  useEffect(() => {
    const onTouchMove = (e: TouchEvent) => {
      if (!dragRef.current || !boardRef.current || e.touches.length === 0)
        return;
      const touch = e.touches[0];
      const { id, type, startX, startY, origX, origY, origW, origH } =
        dragRef.current;
      const dx = touch.clientX - startX;
      const dy = touch.clientY - startY;

      setItems((prev) =>
        prev.map((item) => {
          if (item.id !== id) return item;
          if (type === "move")
            return {
              ...item,
              x: Math.max(0, origX + dx),
              y: Math.max(0, origY + dy),
            };
          return {
            ...item,
            width: Math.max(MIN_SIZE, origW + dx),
            height: Math.max(MIN_SIZE, origH + dy),
          };
        }),
      );
    };

    const onTouchEnd = () => {
      if (dragRef.current) {
        setItems((prev) => {
          saveVisionBoard(prev);
          return prev;
        });
        dragRef.current = null;
      }
    };

    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("touchend", onTouchEnd);
    return () => {
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
    };
  }, []);

  const handleTouchStart = useCallback(
    (e: React.TouchEvent, id: string, type: "move" | "resize") => {
      if (e.touches.length === 0) return;
      const touch = e.touches[0];
      const item = items.find((i) => i.id === id);
      if (!item) return;
      bringToFront(id);
      dragRef.current = {
        id,
        type,
        startX: touch.clientX,
        startY: touch.clientY,
        origX: item.x,
        origY: item.y,
        origW: item.width,
        origH: item.height,
      };
    },
    [items, bringToFront],
  );

  // Add image
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const content = ev.target?.result as string;
      const maxZ = Math.max(0, ...items.map((i) => i.zIndex));
      const newItem: VisionItem = {
        id: `img_${Date.now()}`,
        type: "image",
        content,
        x: 40 + Math.random() * 80,
        y: 40 + Math.random() * 80,
        width: DEFAULT_IMG_SIZE,
        height: DEFAULT_IMG_SIZE,
        zIndex: maxZ + 1,
      };
      persist([...items, newItem]);
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  // Add quote
  const addQuote = () => {
    if (!quoteText.trim()) return;
    const maxZ = Math.max(0, ...items.map((i) => i.zIndex));
    const newItem: VisionItem = {
      id: `txt_${Date.now()}`,
      type: "text",
      content: quoteText.trim(),
      x: 60 + Math.random() * 100,
      y: 60 + Math.random() * 100,
      width: DEFAULT_TEXT_SIZE,
      height: 120,
      zIndex: maxZ + 1,
      fontSize: quoteFontSize,
      color: quoteColor,
    };
    persist([...items, newItem]);
    setQuoteText("");
    setQuoteDialogOpen(false);
  };

  return (
    <div className="space-y-4">
      {/* Quote */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-rose-400 via-fuchsia-400 to-indigo-400 p-6 text-white shadow-lg">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_top_right,white_0%,transparent_60%)]" />
        <p className="relative text-lg md:text-2xl font-bold font-display tracking-tight leading-tight">
          ✨ MANIFESTING IS FUCKING REAL
        </p>
        <p className="relative mt-1 text-white/70 text-sm">
          Build your dream board. Speak it into existence 🌠
        </p>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap gap-2 items-center">
        <Button
          onClick={() => fileInputRef.current?.click()}
          variant="outline"
          className="gap-2"
        >
          🖼️ Add Image
        </Button>
        <Button
          onClick={() => setQuoteDialogOpen(true)}
          variant="outline"
          className="gap-2"
        >
          💬 Add Quote
        </Button>
        {items.length > 0 && (
          <Button
            onClick={() => {
              if (confirm("Clear the entire vision board?")) persist([]);
            }}
            variant="outline"
            className="gap-2 text-destructive hover:text-destructive ml-auto"
          >
            🗑️ Clear Board
          </Button>
        )}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFileChange}
        />
        <p className="text-xs text-muted-foreground w-full">
          📌 Drag to move • Drag bottom-right corner to resize • Hover for
          delete button
        </p>
      </div>

      {/* Vision Board Canvas */}
      <div
        ref={boardRef}
        className="vision-board-canvas rounded-2xl border border-border"
        style={{
          position: "relative",
          width: "100%",
          minHeight: "600px",
          overflow: "hidden",
        }}
      >
        {items.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center text-muted-foreground/50 pointer-events-none">
            <div className="text-center">
              <p className="text-6xl mb-3">🌠</p>
              <p className="text-lg font-display font-bold">
                Your Vision Board
              </p>
              <p className="text-sm mt-1">
                Add images and quotes to manifest your dreams
              </p>
            </div>
          </div>
        )}

        {items.map((item) => (
          <div
            key={item.id}
            className="absolute group no-select"
            style={{
              left: item.x,
              top: item.y,
              width: item.width,
              height: item.height,
              zIndex: item.zIndex,
              cursor:
                dragRef.current?.id === item.id &&
                dragRef.current?.type === "move"
                  ? "grabbing"
                  : "grab",
            }}
            onMouseDown={(e) => handleMouseDown(e, item.id, "move")}
            onTouchStart={(e) => handleTouchStart(e, item.id, "move")}
          >
            {/* Pin sticker */}
            <div
              className="absolute -top-3 left-3 text-xl z-10 pointer-events-none select-none"
              style={{ filter: "drop-shadow(0 2px 3px rgba(0,0,0,0.3))" }}
            >
              📌
            </div>

            {/* Content */}
            {item.type === "image" ? (
              <img
                src={item.content}
                alt="Vision board item"
                className="w-full h-full object-cover rounded-lg shadow-md pointer-events-none select-none"
                draggable={false}
              />
            ) : (
              <div
                className="w-full h-full rounded-lg shadow-md flex items-center justify-center p-3 overflow-hidden"
                style={{
                  backgroundColor: "rgba(255,255,255,0.85)",
                  backdropFilter: "blur(4px)",
                  border: "2px solid rgba(255,255,255,0.9)",
                }}
              >
                <p
                  className="text-center font-bold font-display leading-tight break-words w-full"
                  style={{
                    fontSize: item.fontSize ?? 18,
                    color: item.color ?? "#1a1a2e",
                  }}
                >
                  {item.content}
                </p>
              </div>
            )}

            {/* Delete button */}
            <button
              type="button"
              className="absolute top-1 right-1 w-6 h-6 bg-red-500 text-white rounded-full text-xs
                flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity
                hover:bg-red-600 z-20 shadow-md"
              onClick={(e) => {
                e.stopPropagation();
                deleteItem(item.id);
              }}
              aria-label="Delete item"
            >
              ×
            </button>

            {/* Resize handle */}
            <div
              className="absolute bottom-0 right-0 w-6 h-6 cursor-se-resize z-20 flex items-end justify-end p-1"
              onMouseDown={(e) => {
                e.stopPropagation();
                handleMouseDown(e, item.id, "resize");
              }}
              onTouchStart={(e) => {
                e.stopPropagation();
                handleTouchStart(e, item.id, "resize");
              }}
            >
              <div className="w-3 h-3 border-b-2 border-r-2 border-gray-500 opacity-40 group-hover:opacity-80 transition-opacity" />
            </div>
          </div>
        ))}
      </div>

      {/* Add Quote Dialog */}
      <Dialog open={quoteDialogOpen} onOpenChange={setQuoteDialogOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="font-display">💬 Add a Quote</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <textarea
              className="w-full border border-border rounded-lg p-3 text-sm resize-none min-h-[80px] focus:outline-none focus:ring-2 focus:ring-ring bg-background text-foreground"
              placeholder="Write your manifestation here..."
              value={quoteText}
              onChange={(e) => setQuoteText(e.target.value)}
            />
            <div className="flex gap-3">
              <div className="flex-1">
                <label
                  htmlFor="quote-font-size"
                  className="text-xs text-muted-foreground block mb-1"
                >
                  Font Size
                </label>
                <Input
                  id="quote-font-size"
                  type="number"
                  min="12"
                  max="72"
                  value={quoteFontSize}
                  onChange={(e) =>
                    setQuoteFontSize(Number.parseInt(e.target.value) || 18)
                  }
                />
              </div>
              <div>
                <label
                  htmlFor="quote-color"
                  className="text-xs text-muted-foreground block mb-1"
                >
                  Color
                </label>
                <input
                  id="quote-color"
                  type="color"
                  value={quoteColor}
                  onChange={(e) => setQuoteColor(e.target.value)}
                  className="w-10 h-10 rounded cursor-pointer border border-border"
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setQuoteDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={addQuote} disabled={!quoteText.trim()}>
              Add to Board
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
