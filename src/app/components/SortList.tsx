"use client";

import { ChevronDown, ListFilter } from "lucide-react";
import { useState } from "react";

interface SortListProps {
    list: string[];
    active: number;
    onSelect?: (index: number) => void;
}

export default function SortList({ list, active, onSelect }: SortListProps) {
    const [open, setOpen] = useState(false);
    const [selected, setSelected] = useState(active);

    const handleSelect = (index: number) => {
        setSelected(index);
        setOpen(false);
        if (onSelect) onSelect(index);
    };

    return (
        <div className="relative mb-5">
            <button 
                className="p-2 rounded-xl border-3 border-black flex flex-row items-center gap-3 hover:bg-[var(--bg1)] cursor-pointer w-fit"
                onClick={() => setOpen(!open)}
            >
                <ListFilter className="w-6 h-6" />
                <span>{list[selected]}</span>
                <ChevronDown className={`w-5 h-5 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
            </button>
            {open && (
                <div className="absolute top-full left-0 mt-1 bg-white border-2 border-black rounded-xl overflow-hidden shadow-lg z-50 w-fit min-w-[200px]">
                    {list.map((item, index) => (
                        <button
                            key={index}
                            className={`block w-full text-left px-4 py-2 hover:bg-[var(--bg1)] transition-colors cursor-pointer border-b last:border-b-0 border-gray-200 ${
                                selected === index ? 'bg-[var(--bg1)] font-medium' : ''
                            }`}
                            onClick={() => handleSelect(index)}
                        >
                            {item}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}