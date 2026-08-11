import { inBrowser, onContentUpdated } from "vitepress";

/** Selector of the display math blocks rendered into the document body. */
const BLOCK = "div.vp-doc p.katex-block";

/** Class marking a block whose content overflows and can thus be panned. */
const READY = "pan-ready";

/** Class marking the block a pointer currently drags. */
const HELD = "pan-held";

/** Travel in pixels a pointer makes before a press counts as a drag. */
const THRESHOLD = 3;

/** Slack in pixels absorbing the rounding of the measured widths. */
const SLACK = 1;

interface Grip {
    block: HTMLElement;
    held: boolean;
    pointer: number;
    scroll: number;
    x: number;
}

let frame = 0;
let grip: Grip | undefined;
let observer: ResizeObserver | undefined;

/** Mark a block as ready whenever its content overflows it sideways. */
function mark(block: HTMLElement): void {
    const overflows = block.scrollWidth - block.clientWidth > SLACK;

    block.classList.toggle(READY, overflows);

    if (!overflows) {
        block.classList.remove(HELD);
    }
}

/** Measure every block of the route anew, and watch each for later resizes. */
function scan(): void {
    observer ??= new ResizeObserver((entries) => {
        for (const { target } of entries) {
            mark(target as HTMLElement);
        }
    });

    // The blocks of the former route are gone, so start the watch over.
    observer.disconnect();

    for (const block of document.querySelectorAll<HTMLElement>(BLOCK)) {
        observer.observe(block);
        mark(block);
    }
}

/** Take hold of a ready block the mouse presses, without yet moving it. */
function hold(event: PointerEvent): void {
    if (event.button !== 0 || event.pointerType !== "mouse") {
        return;
    }

    const under = event.target instanceof Element ? event.target : undefined;
    const block = under?.closest<HTMLElement>(`p.katex-block.${READY}`);

    if (!block) {
        return;
    }

    block.setPointerCapture(event.pointerId);

    grip = {
        block,
        held: false,
        pointer: event.pointerId,
        scroll: block.scrollLeft,
        x: event.clientX,
    };
}

/** Scroll the held block against the pointer once the press becomes a drag. */
function move(event: PointerEvent): void {
    if (!grip || event.pointerId !== grip.pointer) {
        return;
    }

    const travel = event.clientX - grip.x;

    if (!grip.held) {
        if (Math.abs(travel) < THRESHOLD) {
            return;
        }

        grip.held = true;
        grip.block.classList.add(HELD);
    }

    // The threshold leaves room for a selection the drag then has to undo.
    document.getSelection()?.removeAllRanges();
    grip.block.scrollLeft = grip.scroll - travel;
}

/** Let the block rest where it stands once the capture ends, however it ends. */
function drop(event: PointerEvent): void {
    if (!grip || event.pointerId !== grip.pointer) {
        return;
    }

    grip.block.classList.remove(HELD);
    grip = undefined;
}

/** Refuse the native drag of the browser while a block is under the mouse. */
function refuse(event: DragEvent): void {
    if (grip) {
        event.preventDefault();
    }
}

/** Collapse the content callbacks of one frame into a single measurement. */
function schedule(): void {
    if (frame) {
        return;
    }

    frame = requestAnimationFrame(() => {
        frame = 0;
        scan();
    });
}

/** Have the mouse drag every overflowing display math block to browse it. */
export function enablePan(): void {
    if (!inBrowser) {
        return;
    }

    onContentUpdated(schedule);

    // A formula widens as its math fonts arrive, which no resize reports.
    document.fonts.addEventListener("loadingdone", schedule);

    document.addEventListener("pointerdown", hold);
    document.addEventListener("pointermove", move);
    document.addEventListener("lostpointercapture", drop);
    document.addEventListener("dragstart", refuse);
}
