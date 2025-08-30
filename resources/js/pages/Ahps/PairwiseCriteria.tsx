// Ahps/PairwiseCriteria.tsx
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

interface Criteria {
    id: number;
    name: string;
}

interface Props {
    criterias: Criteria[];
    data: {
        criterias: number[];
        pCriterias: {
            criteria_a_id: number;
            criteria_b_id: number;
            value: number;
        }[];
    };
    setData: (key: string, value: any) => void;
}

export default function PairwiseCriteria({ criterias, data, setData }: Props) {
    if (data.criterias.length === 0) return null;

    // Hitung jumlah kolom untuk matriks perbandingan berpasangan
    const getColumnTotal = (idB: number) => {
        return data.criterias.reduce((sum, idA) => {
            if (idA === idB) return sum + 1;
            const pair = data.pCriterias.find(
                (p) => p.criteria_a_id === idA && p.criteria_b_id === idB
            );
            return sum + (pair?.value || 0);
        }, 0);
    };

    // Ambil total tiap kolom
    const columnTotals = data.criterias.map((idB) => getColumnTotal(idB));

    // Hitung matriks nilai kriteria (normalisasi)
    const normalizedMatrix = data.criterias.map((idA) =>
        data.criterias.map((idB, colIndex) => {
            const isDiagonal = idA === idB;
            const value = isDiagonal
                ? 1
                : data.pCriterias.find(
                    (p) =>
                        p.criteria_a_id === idA && p.criteria_b_id === idB
                )?.value || 0;

            return columnTotals[colIndex] > 0
                ? value / columnTotals[colIndex]
                : 0;
        })
    );

    const rowSums = normalizedMatrix.map((row) =>
        row.reduce((sum, val) => sum + val, 0)
    );
    // Hitung Priority Vector (rata-rata baris)
    const priorityVector = normalizedMatrix.map((row) => {
        const sumRow = row.reduce((sum, val) => sum + val, 0);
        return sumRow / row.length;
    });

    // Hitung λ max
    const lambdaMax =
        data.criterias.reduce((sum, idA, rowIndex) => {
            const totalRow = data.criterias.reduce((rowSum, idB, colIndex) => {
                const isDiagonal = idA === idB;
                const value = isDiagonal
                    ? 1
                    : data.pCriterias.find(
                        (p) =>
                            p.criteria_a_id === idA &&
                            p.criteria_b_id === idB
                    )?.value || 0;
                return rowSum + value * priorityVector[colIndex];
            }, 0);

            return sum + totalRow / priorityVector[rowIndex];
        }, 0) / data.criterias.length;

    // Hitung CI dan CR
    const n = data.criterias.length;
    const CI = (lambdaMax - n) / (n - 1);
    // Nilai Random Index (RI) tergantung jumlah kriteria (n)
    const RI_VALUES: Record<number, number> = {
        1: 0.00,
        2: 0.00,
        3: 0.58,
        4: 0.90,
        5: 1.12,
        6: 1.24,
        7: 1.32,
        8: 1.41,
        9: 1.45,
        10: 1.49,
    };
    const RI = RI_VALUES[n] || 1.49; // fallback untuk n>10
    const CR = RI === 0 ? 0 : CI / RI;

    return (
        <div className="gap-1.5 mt-4 space-y-8">
            {/* =================== MATRKS BERPASANGAN =================== */}
            <div>
                <Label className="my-3 font-semibold">Matriks Perbandingan Berpasangan</Label>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead></TableHead>
                            {data.criterias.map((idB) => (
                                <TableHead key={`col-${idB}`}>
                                    {criterias.find((c) => c.id === idB)?.name}
                                </TableHead>
                            ))}
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {data.criterias.map((idA) => (
                            <TableRow key={`row-${idA}`}>
                                <TableCell className="font-medium">
                                    {criterias.find((c) => c.id === idA)?.name}
                                </TableCell>
                                {data.criterias.map((idB) => {
                                    const isDiagonal = idA === idB;

                                    return (
                                        <TableCell key={`cell-${idA}-${idB}`}>
                                            {isDiagonal ? (
                                                <span>1</span>
                                            ) : (
                                                <Input
                                                    type="number"
                                                    step="1"
                                                    max="9"
                                                    value={
                                                        data.pCriterias.find(
                                                            (p) =>
                                                                p.criteria_a_id ===
                                                                idA &&
                                                                p.criteria_b_id ===
                                                                idB
                                                        )?.value || ""
                                                    }
                                                    onChange={(e) => {
                                                        let value = parseInt(
                                                            e.target.value
                                                        );

                                                        if (value > 9)
                                                            value = 9;
                                                        if (value < 1)
                                                            value = 1;

                                                        const updated = (
                                                            data.pCriterias ||
                                                            []
                                                        ).filter(
                                                            (p) =>
                                                                !(
                                                                    (p.criteria_a_id ===
                                                                        idA &&
                                                                        p.criteria_b_id ===
                                                                        idB) ||
                                                                    (p.criteria_a_id ===
                                                                        idB &&
                                                                        p.criteria_b_id ===
                                                                        idA)
                                                                )
                                                        );

                                                        updated.push({
                                                            criteria_a_id: idA,
                                                            criteria_b_id: idB,
                                                            value,
                                                        });
                                                        updated.push({
                                                            criteria_a_id: idB,
                                                            criteria_b_id: idA,
                                                            value: 1 / value,
                                                        });

                                                        setData(
                                                            "pCriterias",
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

                        {/* Tambahkan baris jumlah */}
                        <TableRow className="font-bold">
                            <TableCell>Jumlah</TableCell>
                            {columnTotals.map((total, index) => (
                                <TableCell key={`total-${index}`}>
                                    {Number(total).toFixed(3)}
                                </TableCell>
                            ))}
                        </TableRow>
                    </TableBody>
                </Table>
            </div>

            {/* =================== MATRKS NILAI KRITERIA =================== */}
            <div>
                <Label className="my-3 font-semibold">Matriks Nilai Kriteria</Label>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead></TableHead>
                            {data.criterias.map((idB) => (
                                <TableHead key={`col2-${idB}`}>
                                    {criterias.find((c) => c.id === idB)?.name}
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
                                    {criterias.find(
                                        (c) => c.id === data.criterias[rowIndex]
                                    )?.name}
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
                            <TableCell colSpan={data.criterias.length + 1}>
                                Principe Eigen Vector (λ Max)
                            </TableCell>
                            <TableCell>{lambdaMax.toFixed(3)}</TableCell>
                        </TableRow>
                        <TableRow className="font-bold">
                            <TableCell colSpan={data.criterias.length + 1}>
                                Consistency Index (CI)
                            </TableCell>
                            <TableCell>{CI.toFixed(3)}</TableCell>
                        </TableRow>
                        <TableRow className="font-bold">
                            <TableCell colSpan={data.criterias.length + 1}>
                                Consistency Ratio (CR)
                            </TableCell>
                            <TableCell
                                className={
                                    CR < 0.1 ? "text-green-600" : "text-red-600"
                                }
                            >
                                {CR.toFixed(3)} {CR < 0.1 ? "(Konsisten)" : "(Tidak Konsisten)"}
                            </TableCell>
                        </TableRow>
                    </TableBody>
                </Table>
                <div className="mt-3 p-3 text-sm rounded-md bg-gray-100 border">
                    {CR < 0.1 ? (
                        <span className="text-green-600 font-semibold">
                            ✅ Matriks ini Konsisten (CR = {CR.toFixed(3)}), Dalam metode AHP, CR yang kurang dari 10% atau kurang dari 0.1 berarti perbandingan antar kriteria dianggap logis dan dapat diterima.
                        </span>
                    ) : (
                        <span className="text-red-600 font-semibold">
                            ❌ Matriks ini Tidak Konsisten (CR = {CR.toFixed(3)}), Jika lebih besar atau sama dengan 0.1, berarti ada ketidaksesuaian dalam penilaian.
                            &nbsp;– silakan revisi nilai perbandingan.
                        </span>
                    )}
                </div>
            </div>
        </div>
    );
}
