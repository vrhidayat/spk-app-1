import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Table,
    TableHeader,
    TableRow,
    TableHead,
    TableBody,
    TableCell,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Combobox } from "./ComboboxAlternative";

interface Alternative {
    id: number;
    employee_id: number;
}

interface Employee {
    id: number;
    name: string;
}

interface Criteria {
    id: number;
    name: string;
}

interface Props {
    criterias: Criteria[];
    alternatives: Alternative[];
    employees: Employee[];
    data: {
        alternatives: number[];
        pAlternatives: {
            criteria_id: number;
            alternative_a_id: number;
            alternative_b_id: number;
            value: number;
        }[];
    };
    setData: (key: string, value: any) => void;
}

export default function PairwiseAlternative({ alternatives, employees, criterias, data, setData }: Props) {
    const [activeTab, setActiveTab] = useState<string>("");

    useEffect(() => {
        if (criterias.length > 0 && !activeTab) {
            setActiveTab(criterias[0].id.toString());
        }
    }, [criterias, activeTab]);

    const getColumnTotal = (criteria_id: number, idB: number) => {
        return data.alternatives.reduce((sum, idA) => {
            if (idA === idB) return sum + 1;
            const pair = data.pAlternatives.find(
                (p) =>
                    p.criteria_id === criteria_id &&
                    p.alternative_a_id === idA &&
                    p.alternative_b_id === idB
            );
            return sum + (pair?.value || 0);
        }, 0);
    };

    const getEmployeeName = (alternativeId: number) => {
        const alt = alternatives.find((a) => a.id === Number(alternativeId));
        const emp = employees.find((e) => e.id === Number(alt?.employee_id));
        return emp?.name || "-";
    };

    const validAlternatives = Array.from(new Set(data.alternatives.filter(id =>
        alternatives.some(a => a.id === id)
    )));

    if (validAlternatives.length !== data.alternatives.length) {
        setData("alternatives", validAlternatives);
    }

    return (
        <div className="gap-1.5 mt-4 space-y-8">
            <Combobox
                alternatives={alternatives}
                employees={employees}
                value={validAlternatives}
                onChange={(val) => {
                    const newValues = Array.isArray(val) ? val : [val];
                    const filteredValues = newValues.filter(id =>
                        alternatives.some(a => a.id === id)
                    );
                    setData("alternatives", filteredValues);
                }}
            />

            {validAlternatives.length === 0 ? (
                <div className="text-sm text-muted-foreground mt-4">
                    Silakan pilih alternatif terlebih dahulu untuk melakukan perbandingan.
                </div>
            ) : (
                <Tabs
                    value={activeTab}
                    onValueChange={setActiveTab}
                    className="w-full"
                >
                    <TabsList>
                        {criterias.map((c) => (
                            <TabsTrigger key={c.id} value={c.id.toString()}>
                                {c.name}
                            </TabsTrigger>
                        ))}
                    </TabsList>

                    {criterias.map((criteria) => {
                        const columnTotals = validAlternatives.map((idB) =>
                            getColumnTotal(criteria.id, idB)
                        );

                        const normalizedMatrix = validAlternatives.map((idA) =>
                            validAlternatives.map((idB, colIndex) => {
                                const isDiagonal = idA === idB;
                                const value = isDiagonal
                                    ? 1
                                    : data.pAlternatives.find(
                                        (p) =>
                                            p.criteria_id === criteria.id &&
                                            p.alternative_a_id === idA &&
                                            p.alternative_b_id === idB
                                    )?.value || 0;

                                return columnTotals[colIndex] > 0
                                    ? value / columnTotals[colIndex]
                                    : 0;
                            })
                        );

                        const rowSums = normalizedMatrix.map((row) =>
                            row.reduce((sum, val) => sum + val, 0)
                        );
                        const priorityVector = normalizedMatrix.map((row) => {
                            const sumRow = row.reduce((sum, val) => sum + val, 0);
                            return sumRow / row.length;
                        });

                        const lambdaMax =
                            validAlternatives.reduce((sum, idA, rowIndex) => {
                                const totalRow = validAlternatives.reduce(
                                    (rowSum, idB, colIndex) => {
                                        const isDiagonal = idA === idB;
                                        const value = isDiagonal
                                            ? 1
                                            : data.pAlternatives.find(
                                                (p) =>
                                                    p.criteria_id ===
                                                    criteria.id &&
                                                    p.alternative_a_id ===
                                                    idA &&
                                                    p.alternative_b_id ===
                                                    idB
                                            )?.value || 0;
                                        return rowSum + value * priorityVector[colIndex];
                                    },
                                    0
                                );

                                return sum + totalRow / priorityVector[rowIndex];
                            }, 0) / validAlternatives.length;

                        const n = validAlternatives.length;
                        const CI = (lambdaMax - n) / (n - 1);
                        const RI_VALUES: Record<number, number> = {
                            1: 0.0,
                            2: 0.0,
                            3: 0.58,
                            4: 0.90,
                            5: 1.12,
                            6: 1.24,
                            7: 1.32,
                            8: 1.41,
                            9: 1.45,
                            10: 1.49,
                        };
                        const RI = RI_VALUES[n] || 1.49;
                        const CR = RI === 0 ? 0 : CI / RI;

                        return (
                            <TabsContent
                                key={criteria.id}
                                value={criteria.id.toString()}
                            >
                                <div className="space-y-6">
                                    <div>
                                        <Label className="my-3 font-semibold">
                                            Matriks Perbandingan Berpasangan Alternatif &gt;{" "}
                                            {criteria.name}
                                        </Label>
                                        <Table>
                                            <TableHeader>
                                                <TableRow>
                                                    <TableHead></TableHead>
                                                    {validAlternatives.map((idB) => (
                                                        <TableHead key={`col-${idB}`}>
                                                            {getEmployeeName(idB)}
                                                        </TableHead>
                                                    ))}
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {validAlternatives.map((idA) => (
                                                    <TableRow key={`row-${idA}`}>
                                                        <TableCell className="font-medium">
                                                            {getEmployeeName(idA)}
                                                        </TableCell>
                                                        {validAlternatives.map((idB) => {
                                                            const isDiagonal = idA === idB;
                                                            return (
                                                                <TableCell
                                                                    key={`cell-${idA}-${idB}`}
                                                                >
                                                                    {isDiagonal ? (
                                                                        <span>1</span>
                                                                    ) : (
                                                                        <Input
                                                                            type="number"
                                                                            step="1"
                                                                            max="9"
                                                                            value={
                                                                                data.pAlternatives.find(
                                                                                    (p) =>
                                                                                        p.criteria_id ===
                                                                                        criteria.id &&
                                                                                        p.alternative_a_id ===
                                                                                        idA &&
                                                                                        p.alternative_b_id ===
                                                                                        idB
                                                                                )?.value || ""
                                                                            }
                                                                            onChange={(e) => {
                                                                                let value = parseInt(
                                                                                    e.target.value
                                                                                );
                                                                                if (value > 9) value = 9;
                                                                                if (value < 1) value = 1;

                                                                                const updated = (
                                                                                    data.pAlternatives || []
                                                                                ).filter(
                                                                                    (p) =>
                                                                                        !(
                                                                                            p.criteria_id ===
                                                                                            criteria.id &&
                                                                                            ((p.alternative_a_id ===
                                                                                                idA &&
                                                                                                p.alternative_b_id ===
                                                                                                idB) ||
                                                                                                (p.alternative_a_id ===
                                                                                                    idB &&
                                                                                                    p.alternative_b_id ===
                                                                                                    idA))
                                                                                        )
                                                                                );

                                                                                updated.push({
                                                                                    criteria_id: criteria.id,
                                                                                    alternative_a_id: idA,
                                                                                    alternative_b_id: idB,
                                                                                    value,
                                                                                });
                                                                                updated.push({
                                                                                    criteria_id: criteria.id,
                                                                                    alternative_a_id: idB,
                                                                                    alternative_b_id: idA,
                                                                                    value: 1 / value,
                                                                                });

                                                                                setData(
                                                                                    "pAlternatives",
                                                                                    updated
                                                                                );
                                                                            }}
                                                                        />
                                                                    )}
                                                                </TableCell>
                                                            );
                                                        })}
                                                    </TableRow>
                                                ))}
                                                <TableRow className="font-bold">
                                                    <TableCell>Jumlah</TableCell>
                                                    {columnTotals.map((total, index) => (
                                                        <TableCell key={`total-${index}`}>
                                                            {total.toFixed(3)}
                                                        </TableCell>
                                                    ))}
                                                </TableRow>
                                            </TableBody>
                                        </Table>
                                    </div>

                                    <div>
                                        <Label className="my-3 font-semibold">
                                            Matriks Nilai Alternatif &gt; {criteria.name}
                                        </Label>
                                        <Table>
                                            <TableHeader>
                                                <TableRow>
                                                    <TableHead></TableHead>
                                                    {validAlternatives.map((idB) => (
                                                        <TableHead key={`col2-${idB}`}>
                                                            {getEmployeeName(idB)}
                                                        </TableHead>
                                                    ))}
                                                    <TableHead>Jumlah</TableHead>
                                                    <TableHead>Priority Vector</TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {normalizedMatrix.map((row, rowIndex) => (
                                                    <TableRow key={`norm-row-${rowIndex}`}>
                                                        <TableCell className="font-medium">
                                                            {getEmployeeName(
                                                                validAlternatives[rowIndex]
                                                            )}
                                                        </TableCell>
                                                        {row.map((val, colIndex) => (
                                                            <TableCell
                                                                key={`norm-cell-${rowIndex}-${colIndex}`}
                                                            >
                                                                {val.toFixed(3)}
                                                            </TableCell>
                                                        ))}
                                                        <TableCell className="font-bold">
                                                            {rowSums[rowIndex].toFixed(3)}
                                                        </TableCell>
                                                        <TableCell className="font-bold">
                                                            {priorityVector[rowIndex].toFixed(3)}
                                                        </TableCell>
                                                    </TableRow>
                                                ))}
                                                <TableRow className="font-bold">
                                                    <TableCell
                                                        colSpan={validAlternatives.length + 1}
                                                    >
                                                        Principe Eigen Vector (λ Max)
                                                    </TableCell>
                                                    <TableCell>{lambdaMax.toFixed(3)}</TableCell>
                                                </TableRow>
                                                <TableRow className="font-bold">
                                                    <TableCell
                                                        colSpan={validAlternatives.length + 1}
                                                    >
                                                        CI
                                                    </TableCell>
                                                    <TableCell>{CI.toFixed(3)}</TableCell>
                                                </TableRow>
                                                <TableRow className="font-bold">
                                                    <TableCell
                                                        colSpan={validAlternatives.length + 1}
                                                    >
                                                        CR
                                                    </TableCell>
                                                    <TableCell
                                                        className={
                                                            CR < 0.1
                                                                ? "text-green-600"
                                                                : "text-red-600"
                                                        }
                                                    >
                                                        {CR.toFixed(3)}{" "}
                                                        {CR < 0.1
                                                            ? "(Konsisten)"
                                                            : "(Tidak Konsisten)"}
                                                    </TableCell>
                                                </TableRow>
                                            </TableBody>
                                        </Table>
                                    </div>
                                </div>
                            </TabsContent>
                        );
                    })}
                </Tabs>
            )}
        </div>
    );
}
