import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from '@inertiajs/react';

interface PaginateProps {
    currentPage: number;
    lastPage: number;
    from?: number;
    to?: number;
    total: number;
    basePath: string;
    preserveScroll?: boolean;
    preserveState?: boolean;
}

export function Paginate({
    currentPage,
    lastPage,
    from,
    to,
    total,
    basePath,
    preserveScroll = true,
    preserveState = true,
}: PaginateProps) {
    if (lastPage <= 1) return null;

    return (
        <div className="space-y-4">
            {/* Información superior */}
            <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">
                    Mostrando {from || 0}-{to || 0} de {total} resultados
                </p>
            </div>

            {/* Controles de paginación */}
            <div className="flex items-center justify-center gap-2">
                {/* Botón Anterior */}
                <Link
                    href={`${basePath}?page=${currentPage - 1}`}
                    preserveScroll={preserveScroll}
                    preserveState={preserveState}
                >
                    <Button
                        variant="outline"
                        size="sm"
                        disabled={currentPage === 1}
                    >
                        <ChevronLeft className="h-4 w-4 mr-1" />
                        Anterior
                    </Button>
                </Link>

                {/* Números de página */}
                <div className="flex items-center gap-1">
                    {Array.from({ length: Math.min(5, lastPage) }, (_, i) => {
                        let pageNumber;
                        if (lastPage <= 5) {
                            pageNumber = i + 1;
                        } else if (currentPage <= 3) {
                            pageNumber = i + 1;
                        } else if (currentPage >= lastPage - 2) {
                            pageNumber = lastPage - 4 + i;
                        } else {
                            pageNumber = currentPage - 2 + i;
                        }

                        return (
                            <Link
                                key={pageNumber}
                                href={`${basePath}?page=${pageNumber}`}
                                preserveScroll={preserveScroll}
                                preserveState={preserveState}
                            >
                                <Button
                                    variant={currentPage === pageNumber ? 'default' : 'outline'}
                                    size="sm"
                                    className="w-9"
                                >
                                    {pageNumber}
                                </Button>
                            </Link>
                        );
                    })}
                </div>

                {/* Botón Siguiente */}
                <Link
                    href={`${basePath}?page=${currentPage + 1}`}
                    preserveScroll={preserveScroll}
                    preserveState={preserveState}
                >
                    <Button
                        variant="outline"
                        size="sm"
                        disabled={currentPage === lastPage}
                    >
                        Siguiente
                        <ChevronRight className="h-4 w-4 ml-1" />
                    </Button>
                </Link>
            </div>

            {/* Información de página */}
            <div className="text-center text-sm text-muted-foreground">
                Página {currentPage} de {lastPage}
            </div>
        </div>
    );
}