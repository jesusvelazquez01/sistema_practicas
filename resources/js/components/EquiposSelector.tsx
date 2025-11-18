import * as React from 'react';
import { X, Package } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import type { EquipoOption } from '@/types';

interface EquiposSelectorProps {
  disponibles: EquipoOption[];
  seleccionados: number[];
  onSelectionChange: (ids: number[]) => void;
}

export function EquiposSelector({
  disponibles,
  seleccionados,
  onSelectionChange,
}: EquiposSelectorProps) {
  const [popoverOpen, setPopoverOpen] = React.useState(false);

  const handleSelectEquipo = (equipo: EquipoOption) => {
    if (!seleccionados.includes(equipo.value)) {
      onSelectionChange([...seleccionados, equipo.value]);
    }
    setPopoverOpen(false);
  };

  const handleRemoveEquipo = (id: number) => {
    onSelectionChange(seleccionados.filter((c) => c !== id));
  };

  const availableEquipos = disponibles.filter(
    (equipo) => !seleccionados.includes(equipo.value)
  );

  const selectedEquipos = disponibles.filter((equipo) =>
    seleccionados.includes(equipo.value)
  );

  return (
    <div className="space-y-4">
      <div>
        <Label htmlFor="equipos">Equipos (opcional)</Label>
        <Popover open={popoverOpen} onOpenChange={setPopoverOpen}>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              role="combobox"
              aria-expanded={popoverOpen}
              className="w-full justify-start text-left font-normal"
            >
              <Package className="mr-2 h-4 w-4 shrink-0 opacity-50" />
              <span className="text-muted-foreground">
                {seleccionados.length === 0
                  ? 'Buscar equipo...'
                  : `${seleccionados.length} equipo(s) seleccionado(s)`}
              </span>
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-full p-0" align="start">
            <Command>
              <CommandInput placeholder="Buscar equipo..." />
              <CommandList>
                <CommandEmpty>No se encontraron equipos</CommandEmpty>
                <CommandGroup>
                  {availableEquipos.map((equipo) => (
                    <CommandItem
                      key={equipo.value}
                      value={equipo.label}
                      onSelect={() => handleSelectEquipo(equipo)}
                    >
                      <span>{equipo.label}</span>
                    </CommandItem>
                  ))}
                </CommandGroup>
              </CommandList>
            </Command>
          </PopoverContent>
        </Popover>
      </div>

      <div className="space-y-2">
        <Label>Equipos seleccionados</Label>
        {selectedEquipos.length === 0 ? (
          <div className="flex items-center justify-center rounded-lg border border-dashed p-6">
            <p className="text-sm text-muted-foreground">
              No hay equipos seleccionados
            </p>
          </div>
        ) : (
          <div className="flex flex-wrap gap-2">
            {selectedEquipos.map((equipo) => (
              <Badge
                key={equipo.value}
                variant="secondary"
                className="gap-1 px-3 py-1.5"
              >
                <span className="text-sm font-medium">{equipo.label}</span>
                <button
                  type="button"
                  onClick={() => handleRemoveEquipo(equipo.value)}
                  className="rounded-full p-0.5 hover:bg-muted transition-colors ml-1"
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}