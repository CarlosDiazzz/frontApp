"use client";

import { useMapsLibrary } from "@vis.gl/react-google-maps";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { inputClass } from "@/lib/ui";

const DEBOUNCE_MS = 300;
const MIN_CHARS = 3;

type Prediction = google.maps.places.PlacePrediction;

type PlaceSearchProps = {
  onSelect: (place: google.maps.places.Place) => void;
  onError: () => void;
};

/** Autocompletado con Places API (New). */
export function PlaceSearch({ onSelect, onError }: PlaceSearchProps) {
  const places = useMapsLibrary("places");
  const id = useId();
  const [value, setValue] = useState("");
  const [options, setOptions] = useState<Prediction[]>([]);
  const [active, setActive] = useState(-1);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const latest = useRef(0);
  // Agrupa las pulsaciones y la elección en una sola sesión de facturación.
  const token = useRef<google.maps.places.AutocompleteSessionToken>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const close = () => {
    clearTimeout(timer.current);
    latest.current += 1; // descarta respuestas en camino
    setOptions([]);
    setActive(-1);
  };

  const search = (input: string) => {
    setValue(input);
    close();
    if (!places || input.trim().length < MIN_CHARS) return;

    const request = latest.current;
    timer.current = setTimeout(async () => {
      try {
        token.current ??= new places.AutocompleteSessionToken();
        const { suggestions } =
          await places.AutocompleteSuggestion.fetchAutocompleteSuggestions({
            input,
            sessionToken: token.current,
          });
        if (request !== latest.current) return;
        setOptions(
          suggestions.flatMap((s) =>
            s.placePrediction ? [s.placePrediction] : [],
          ),
        );
      } catch {
        if (request === latest.current) onError();
      }
    }, DEBOUNCE_MS);
  };

  const choose = (prediction: Prediction) => {
    close();
    setValue(prediction.text.text);
    token.current = undefined; // pedir los detalles del lugar cierra la sesión
    onSelect(prediction.toPlace());
  };

  const handleKey = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault(); // no enviar el formulario de usuario
      if (options[active]) choose(options[active]);
    } else if (event.key === "Escape") {
      close();
    } else if (
      options.length &&
      (event.key === "ArrowDown" || event.key === "ArrowUp")
    ) {
      event.preventDefault();
      const step = event.key === "ArrowDown" ? 1 : -1;
      const from = active < 0 && step < 0 ? 0 : active;
      setActive((from + step + options.length) % options.length);
    }
  };

  return (
    <div className="relative space-y-1">
      <label htmlFor={id} className="block text-sm font-medium">
        Buscar dirección
      </label>
      {/* Sin `name`: no forma parte de los datos del usuario. */}
      <input
        id={id}
        role="combobox"
        aria-expanded={options.length > 0}
        aria-controls={`${id}-list`}
        aria-activedescendant={active >= 0 ? `${id}-${active}` : undefined}
        aria-autocomplete="list"
        autoComplete="off"
        className={inputClass}
        placeholder="Escribe una calle o un lugar"
        value={value}
        onChange={(event) => search(event.target.value)}
        onKeyDown={handleKey}
        onBlur={close}
      />
      <ul
        id={`${id}-list`}
        role="listbox"
        hidden={options.length === 0}
        className="absolute z-10 w-full overflow-hidden rounded-md border border-gray-200 bg-white text-sm shadow-lg"
      >
        {options.map((option, index) => (
          <li
            key={option.placeId}
            id={`${id}-${index}`}
            role="option"
            aria-selected={index === active}
            // Evita que el input pierda el foco (y cierre la lista) antes del clic.
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => choose(option)}
            className={`cursor-pointer px-3 py-2 hover:bg-blue-50 ${
              index === active ? "bg-blue-50" : ""
            }`}
          >
            {option.text.text}
          </li>
        ))}
      </ul>
    </div>
  );
}
