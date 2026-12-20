export interface Rect {
    /** Canto superior esquerdo. */
    x: number;
    y: number;
    width: number;
    height: number;
}

/** Verdadeiro se os retângulos se sobrepõem (apenas encostar não conta). */
export function rectsOverlap(a: Rect, b: Rect): boolean {
    return (
        a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y
    );
}
