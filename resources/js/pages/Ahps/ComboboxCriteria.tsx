// Ahps/ComboboxCriteria.tsx
import * as React from "react"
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

interface Criteria {
    id: number;
    name: string;
}
interface ComboboxProps {
    criterias: Criteria[]
    value: number[]
    onChange: (value: number[]) => void
}

export function Combobox({ criterias, value, onChange }: ComboboxProps) {
    const [open, setOpen] = React.useState(false)
    const toggleValue = (id: number) => {
        if (value.includes(id)) {
            onChange(value.filter((v) => v !== id))
        } else {
            onChange([...value, id])
        }
    }

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={open}
                    className={cn(
                        "w-full min-h-[2.5rem] justify-between flex-wrap text-left",
                        value.length ? "items-start" : "items-center"
                    )}
                >
                    <div className="flex flex-wrap gap-1 max-w-full">
                        {value.length > 0 ? (
                            value.map((id) => (
                                <span
                                    key={id}
                                    className="flex items-center gap-1 px-2 py-1 rounded-lg border
                                        bg-black dark:bg-white text-xs font-medium
                                        text-white dark:text-black"
                                >
                                    {criterias.find((c) => c.id === id)?.name}
                                </span>
                            ))
                        ) : (
                            <span className="text-muted-foreground text-sm">
                                Select criteria...
                            </span>
                        )}
                    </div>
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[200px] p-0">
                <Command>
                    <CommandInput placeholder="Search criteria..." />
                    <CommandEmpty>No criteria found.</CommandEmpty>
                    <CommandList>
                        <CommandGroup>
                            {criterias.map((criteria) => (
                                <CommandItem
                                    key={criteria.id}
                                    value={criteria.id.toString()}
                                    onSelect={() => {
                                        toggleValue(criteria.id);
                                    }}>
                                    <Check
                                        className={cn(
                                            "mr-2 h-4 w-4",
                                            value.includes(criteria.id) ? "opacity-100" : "opacity-0"
                                        )}
                                    />
                                    {criteria.name}
                                </CommandItem>
                            ))}
                        </CommandGroup>
                    </CommandList>
                </Command>
            </PopoverContent>
        </Popover>
    )
}
