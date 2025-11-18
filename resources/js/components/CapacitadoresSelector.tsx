import * as React from 'react';
import { X, Users } from 'lucide-react';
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
import type { CapacitadorOption } from '@/types';

interface CapacitadoresSelectorProps {
  disponibles: CapacitadorOption[];
  seleccionados: number[];
  onSelectionChange: (ids: number[]) => void;
}

export function CapacitadoresSelector({
  disponibles,
  seleccionados,
  onSelectionChange,
}: CapacitadoresSelectorProps) {
  const [popoverOpen, setPopoverOpen] = React.useState(false);

  const handleSelectCapacitador = (capacitador: CapacitadorOption) => {
    if (!seleccionados.includes(capacitador.value)) {
      onSelectionChange([...seleccionados, capacitador.value]);
    }
    setPopoverOpen(false);
  };

  const handleRemoveCapacitador = (id: number) => {
    onSelectionChange(seleccionados.filter((c) => c !== id));
  };

  const availableCapacitadores = disponibles.filter(
    (capacitador) => !seleccionados.includes(capacitador.value)
  );

  const selectedCapacitadores = disponibles.filter((cap) =>
    seleccionados.includes(cap.value)
  );

  return (
    <div className="space-y-4">
      <div>
        <Label htmlFor="capacitadores">Capacitadores *</Label>
        <Popover open={popoverOpen} onOpenChange={setPopoverOpen}>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              role="combobox"
              aria-expanded={popoverOpen}
              className="w-full justify-start text-left font-normal"
            >
              <Users className="mr-2 h-4 w-4 shrink-0 opacity-50" />
              <span className="text-muted-foreground">
                {seleccionados.length === 0
                  ? 'Buscar capacitador...'
                  : `${seleccionados.length} capacitador(es) seleccionado(s)`}
              </span>
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-full p-0" align="start">
            <Command>
              <CommandInput placeholder="Buscar capacitador..." />
              <CommandList>
                <CommandEmpty>No se encontraron capacitadores</CommandEmpty>
                <CommandGroup>
                  {availableCapacitadores.map((capacitador) => (
                    <CommandItem
                      key={capacitador.value}
                      value={capacitador.label}
                      onSelect={() => handleSelectCapacitador(capacitador)}
                    >
                      <span>{capacitador.label}</span>
                    </CommandItem>
                  ))}
                </CommandGroup>
              </CommandList>
            </Command>
          </PopoverContent>
        </Popover>
      </div>

      <div className="space-y-2">
        <Label>Capacitadores seleccionados</Label>
        {selectedCapacitadores.length === 0 ? (
          <div className="flex items-center justify-center rounded-lg border border-dashed p-6">
            <p className="text-sm text-muted-foreground">
              No hay capacitadores seleccionados
            </p>
          </div>
        ) : (
          <div className="flex flex-wrap gap-2">
            {selectedCapacitadores.map((capacitador) => (
              <Badge
                key={capacitador.value}
                variant="secondary"
                className="gap-1 px-3 py-1.5"
              >
                <span className="text-sm font-medium">{capacitador.label}</span>
                <button
                  type="button"
                  onClick={() => handleRemoveCapacitador(capacitador.value)}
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
