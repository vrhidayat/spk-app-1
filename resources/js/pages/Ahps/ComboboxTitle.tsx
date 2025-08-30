// Ahps/ComboboxTitle.tsx
import { Check, ChevronsUpDown, } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from "@/components/ui/command"
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"
import { useState } from "react"

interface Project {
    id: number;
    title: string;
}

interface ComboboxProps {
    projects: Project[]
    value: number | null
    onChange: (value: number[]) => void
    disabled?: boolean
}

export function Combobox({ projects, value, onChange, disabled }: ComboboxProps) {
    const [open, setOpen] = useState(false)

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={open}
                    disabled={disabled}
                    className="w-full justify-between"
                >
                    {value
                        ? projects.find((p) => p.id === value)?.title
                        : "Select Project..."}
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[200px] p-0">
                <Command>
                    <CommandInput placeholder="Search Project..." />
                    <CommandList>
                        <CommandEmpty>No Project found.</CommandEmpty>
                        <CommandGroup>
                            {projects.map((project) => (
                                <CommandItem
                                    key={project.id}
                                    value={project.id.toString()}
                                    onSelect={(currentValue) => {
                                        onChange(
                                            value === project.id ? null : project.id
                                        )
                                        setOpen(false)
                                    }}
                                >
                                    {project.title}
                                    <Check
                                        className={cn(
                                            "ml-auto",
                                            value === project.id ? "opacity-100" : "opacity-0"
                                        )}
                                    />
                                </CommandItem>
                            ))}
                        </CommandGroup>
                    </CommandList>
                </Command>
            </PopoverContent>
        </Popover>
    )
}
