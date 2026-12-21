import { useEffect, useMemo } from "react";
import { Table } from "@tanstack/table-core";

// Types
import { IPaginationProps } from "@components/molecules/Pagination";

/**
 * Whether the consumer controls the current page: it passes `current` and `onPageChange`.
 */
export const isControlledPagination = (paginationProp: boolean | IPaginationProps) =>
    typeof paginationProp === "object" && paginationProp.current !== undefined && !!paginationProp.onPageChange;

export const useTablePagination = <TData>(paginationProp: boolean | IPaginationProps, table: Table<TData>) => {
    const config: IPaginationProps = typeof paginationProp === "object" ? paginationProp : {};

    const isControlledPage = isControlledPagination(paginationProp);
    const isControlledPageSize =
        typeof paginationProp === "object" &&
        paginationProp.pageSize !== undefined &&
        !!paginationProp.onPageSizeChange;

    const { pageIndex: currentPageIndex, pageSize: currentPageSize } = table.getState().pagination;
    const totalPages = config.totalPages ?? table.getPageCount();
    const totalItems = config.totalItems ?? table.getRowCount();

    useEffect(() => {
        if (isControlledPage && config.current !== undefined) {
            const pageIndex = config.current - 1;
            if (table.getState().pagination.pageIndex !== pageIndex) {
                table.setPageIndex(pageIndex);
            }
        }
    }, [config.current, isControlledPage, table]);

    useEffect(() => {
        if (isControlledPageSize && config.pageSize !== undefined) {
            if (table.getState().pagination.pageSize !== config.pageSize) {
                table.setPageSize(config.pageSize);
            }
        }
    }, [config.pageSize, isControlledPageSize, table]);

    const paginationProps = useMemo(() => {
        if (!paginationProp) return null;

        return {
            ...config,
            totalPages,
            totalItems,
            current: isControlledPage ? config.current : currentPageIndex + 1,
            pageSize: isControlledPageSize ? config.pageSize : currentPageSize,
            showInputPageField: config.showInputPageField ?? false,
            rowsPerPageOptions: config.rowsPerPageOptions ?? undefined,

            onPageChange: (page: number) => {
                if (!isControlledPage) {
                    table.setPageIndex(page - 1);
                }
                config.onPageChange?.(page);
            },
            onPageSizeChange: (size: number) => {
                if (!isControlledPageSize) {
                    table.setPageSize(size);
                }
                config.onPageSizeChange?.(size);
            }
        };
    }, [
        paginationProp,
        config,
        isControlledPage,
        isControlledPageSize,
        currentPageIndex,
        currentPageSize,
        totalPages,
        totalItems,
        table
    ]);

    return { paginationProps };
};
