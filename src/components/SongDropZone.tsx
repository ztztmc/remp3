import { useState, useRef } from "react";
import { CircleAlert } from "lucide-react";

interface SongDropZoneProps {
    onFilesAdded: (files: FileList) => void;
    error?: string | null;
    className?: string; // To allow custom positioning/sizing if needed
    children?: React.ReactNode; // Content to display inside
}

export default function SongDropZone({ onFilesAdded, error, className, children }: SongDropZoneProps) {
    const [isDragging, setIsDragging] = useState(false);
    const dragCounter = useRef(0);
    const inputRef = useRef<HTMLInputElement>(null);

    const handleDragEnter = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        dragCounter.current++;
        if (e.dataTransfer.items && e.dataTransfer.items.length > 0) {
            setIsDragging(true);
        }
    };

    const handleDragLeave = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        dragCounter.current--;
        if (dragCounter.current === 0) {
            setIsDragging(false);
        }
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
        dragCounter.current = 0;
        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            onFilesAdded(e.dataTransfer.files);
        }
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
    };

    const openFileDialog = () => {
        inputRef.current?.click();
    };

    return (
        <div
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragEnter={handleDragEnter}
            onDragLeave={handleDragLeave}
            onClick={openFileDialog} // Make whole zone clickable if desired, or just the link.
            // But the original code only had the link clickable.
            // However, making the whole area clickable is often better UX for a "box".
            // Let's stick to the original design for internal content but careful with click propagation.
            // Actually, if I put "onClick={openFileDialog}" on the div, it works, but I must ensure children don't block it unless intended.
            className={`relative transition-colors cursor-pointer ${className ?? ""} ${isDragging ? "bg-secondary" : "bg-transparent"
                }`}
        >
            {/* Hidden Input */}
            <input
                ref={inputRef}
                type="file"
                accept="audio/*"
                multiple
                hidden
                onChange={(e) => {
                    if (e.target.files && e.target.files.length > 0) {
                        onFilesAdded(e.target.files);
                    }
                    // Reset value so same files can be selected again if needed
                    e.target.value = "";
                }}
                onClick={(e) => e.stopPropagation()} // Prevent bubble up
            />

            {children}

            {/* Error Display - if we want it built-in, or we can pass it as children. 
          The original had it inside. Let's include it if passed. */}
            {error && (
                <p className="mt-2 text-sm text-center rounded-full bg-red-950 text-red-400 px-4 py-2 absolute bottom-4 left-1/2 transform -translate-x-1/2 pointer-events-none">
                    <CircleAlert className="inline mb-0.5 mr-2 w-5" />
                    {error}
                </p>
            )}
        </div>
    );
}
