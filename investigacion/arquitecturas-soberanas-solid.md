---
title: "Hacia nuevas arquitecturas de aplicaciones soberanas"
date: 2026-12-02
resumen: "Cuando quise usar por-hacer desde el celular, la solución obvia era montar un backend, aunque eso implicaba mantener un servidor y volver opaco lo que ocurre con mis datos. Este apunte reconstruye cómo Solid me permitió invertir la relación entre la aplicación y los datos, y cómo esa inversión dio origen a la idea de la cooperativa."
draft: false
tipo: apunte
borrador: false
---

Cuando comencé a construir por-hacer, una aplicación para gestionar una lista de accionables, quise que funcionara sin una API detrás. Desde el inicio me rondaba una pregunta que después resultaría central, y que consistía en saber dónde quería que viviera la información que alimenta el estado de la aplicación. La primera respuesta fue el almacenamiento propio del navegador, mediante la API [LocalStorage](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage), que resolvía el problema sin servidor alguno.

## Haciendo la aplicación multidispositivo

Esa solución funcionó hasta que quise abrir mis tareas desde el celular. LocalStorage pertenece a un navegador en un dispositivo, de modo que el estado quedaba encerrado en el computador donde lo había creado. Lo más tentador era escribir una API REST con un backend liviano que guardara la información, pero esa decisión tenía dos costos. El primero era mantener un servidor, una base de datos y un esquema de autenticación para una aplicación que solo uso yo. El segundo era menos evidente, porque al poner los datos detrás de una API propia volvía opaco lo que ocurre con ellos, incluso para mí, y reproducía a escala doméstica la misma arquitectura que critico en las plataformas. En ese punto di por primera vez con el estándar Solid y sus pods.

## Un pod en una Raspberry Pi

Instalé Community Solid Server en una Raspberry Pi, que terminó siendo el primer nodo de la tecnocooperativa. Desde entonces por-hacer guarda mis tareas en mi pod, lo que me permite recuperar y respaldar el estado de la aplicación, que en definitiva son mis tareas, en un lugar bajo mi control. Así conseguí abrir la aplicación desde el celular o desde cualquier navegador sin escribir un backend propiamente tal, puesto que la aplicación solo supone que existe un pod donde leer y escribir.

## Invertir la relación

Este diseño importa porque una capacidad central de la cooperativa consiste en que cada miembro tenga un pod y un WebID con los cuales controlar su información. En el modelo habitual el usuario abre una cuenta dentro de la aplicación y le entrega sus datos bajo las condiciones que ella fija. Con Solid la dirección se invierte, ya que el usuario se identifica con su WebID y la aplicación se autentica con esa identidad para leer y escribir en el pod, mientras el usuario conserva la posibilidad de revocar el acceso o cambiar de aplicación sin perder sus datos. La aplicación pasa entonces a ser una utilidad que se ejecuta sobre los datos del pod, y por esa razón en la cooperativa preferimos llamarlas capacidades.

La inversión tiene consecuencias prácticas inmediatas. Como mis tareas están guardadas como datos estructurados en un lugar al que accedo directamente, puedo analizarlas con cualquier modelo de IA, por ejemplo para saber cuántas completé en la semana, sin pedirle a la aplicación que exporte nada. La interoperabilidad sigue la misma lógica, ya que otras aplicaciones pueden leer esas mismas tareas para otros fines, como análisis, gráficos o presentaciones.

## Cuánto pesa lo que las empresas saben de mí

Una pregunta como cuánto pesa la información digital que las empresas tienen de mí resulta difícil o imposible de responder, porque son las mismas empresas las que poseen esa información y las que fijan las condiciones de su extracción, su tratamiento y su explotación comercial. Con un pod la respuesta se vuelve sencilla, pues basta medir cuánto ocupa el pod para saber cuánta información hay. Además puedo ver qué datos usa y crea la aplicación para funcionar, de modo que también los metadatos se vuelven visibles y la aplicación expone su propia operación en el plano de la información.

## Qué podemos aprender de esto

El control sobre los datos aparece en este recorrido como una consecuencia de la arquitectura. Cuando el dato reside en un pod que el usuario controla, la pregunta por quién tiene qué información puede responderse inspeccionando un directorio. Esta transparencia, sin embargo, tiene límites que conviene nombrar. El pod muestra lo que las aplicaciones escriben en él, pero una aplicación podría igualmente enviar telemetría o inferencias a otro lugar, de manera que la arquitectura reduce la opacidad sin eliminar la necesidad de confiar en quien programa la aplicación. Del mismo modo, la confianza se desplaza hacia quien opera el servidor donde vive el pod, que en mi caso es una Raspberry Pi administrada por la cooperativa. Por último, la interoperabilidad depende de que distintas aplicaciones acuerden vocabularios comunes para describir los datos, y ese acuerdo tampoco surge de la tecnología por sí sola.

Cada uno de estos límites traslada el problema desde el código hacia la organización. Quién opera los servidores, quién audita las capacidades y quién acuerda los vocabularios son preguntas de gobierno que ninguna especificación técnica resuelve. Ahí encuentro la genealogía de la cooperativa, porque lo que empezó como una forma de sincronizar una lista de tareas terminó exigiendo una manera colectiva de decidir cómo queremos tecnologizarnos, con la infraestructura como su consecuencia.