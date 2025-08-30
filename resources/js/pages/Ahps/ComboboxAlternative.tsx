// Ahps/ComboboxAlternative.tsx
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

interface Alternative {
    id: number;
    employee_id: number;
}

interface Employee {
    id: number;
    name: string;
}
interface ComboboxProps {
    alternatives: Alternative[]
    employees: Employee[]
    value: number[]
    onChange: (value: number[]) => void
}

export function Combobox({ alternatives = [], employees = [], value = [], onChange }: ComboboxProps) {
    const [open, setOpen] = React.useState(false);

    const toggleValue = (id: number) => {
        if (value.includes(id)) {
            onChange(value.filter((v) => v !== id));
        } else {
            onChange([...value, id]);
        }
    };

    const getEmployeeName = (alternative: Alternative) => {
        if (!alternative || !employees?.length) return "Unknown";

        const employeeId = Number(alternative.employee_id);
        const employee = employees.find((e) => Number(e.id) === employeeId);

        if (!employee) {
            // console.warn("Employee not found:", employeeId, employees);
            return "Unknown";
        }

        return employee.name;
    };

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
                            value.map((id) => {
                                const alt = alternatives?.find((a) => a.id === id);
                                return (
                                    <span
                                        key={id}
                                        className="flex items-center gap-1 px-2 py-1 rounded-lg border
                                            bg-black dark:bg-white text-xs font-medium
                                            text-white dark:text-black"
                                    >
                                        {alt ? getEmployeeName(alt) : "Unknown"}
                                    </span>
                                );
                            })
                        ) : (
                            <span className="text-muted-foreground text-sm">
                                Select alternatives...
                            </span>
                        )}
                    </div>
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[250px] p-0">
                <Command>
                    <CommandInput placeholder="Search alternatives..." />
                    <CommandEmpty>No alternative found.</CommandEmpty>
                    <CommandList>
                        <CommandGroup>
                            {alternatives?.map((alternative) => (
                                <CommandItem
                                    key={alternative.id}
                                    value={alternative.id.toString()}
                                    onSelect={() => {
                                        toggleValue(alternative.id);
                                    }}
                                >
                                    <Check
                                        className={cn(
                                            "mr-2 h-4 w-4",
                                            value.includes(alternative.id)
                                                ? "opacity-100"
                                                : "opacity-0"
                                        )}
                                    />
                                    {getEmployeeName(alternative)}
                                </CommandItem>
                            ))}
                        </CommandGroup>
                    </CommandList>
                </Command>
            </PopoverContent>
        </Popover>
    );
}
