export function obtenerDominioPddl() {
  return `; Dominio STRIPS minimo para mover agentes en una rejilla.
; Se usan identificadores en castellano sin tildes para evitar problemas.
(define (domain laberinto_patrulla)
  (:requirements :strips :typing)
  (:types agente casilla)

  ; Hecho de posicion: el agente esta en una casilla concreta.
  (:predicates
    (esta_en ?agente - agente ?casilla - casilla)
    ; Relacion de vecindad dirigida entre casillas walkable.
    (adyacente ?desde - casilla ?hasta - casilla)
    ; Restriccion por agente: en fase 1 todas las casillas del recorte son permitidas.
    (permitida ?agente - agente ?casilla - casilla)
    ; Una casilla libre no esta ocupada por otro agente.
    (libre ?casilla - casilla)
  )

  ; Accion de movimiento elemental entre casillas adyacentes.
  (:action mover
    :parameters (?agente - agente ?desde - casilla ?hasta - casilla)
    :precondition (and
      (esta_en ?agente ?desde)
      (adyacente ?desde ?hasta)
      (permitida ?agente ?hasta)
      (libre ?hasta)
    )
    :effect (and
      (not (esta_en ?agente ?desde))
      (esta_en ?agente ?hasta)
      (libre ?desde)
      (not (libre ?hasta))
    )
  )
)`;
}
