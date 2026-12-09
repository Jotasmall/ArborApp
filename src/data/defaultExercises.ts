import { ProblemTreeExercise } from '../types';

export const PRELOADED_PROGRAMS = [
  'Mercadeo',
  'Logística',
  'Ventas'
];

export const DEFAULT_EXERCISES: ProblemTreeExercise[] = [
  // ========================================================
  // LÍNEA DE FORMACIÓN 1: MERCADEO
  // ========================================================
  {
    id: 'mkt-01',
    programaFormacion: 'Mercadeo',
    nivel: 1,
    nivelEtiqueta: 'Nivel 1: Básico',
    problema: 'Baja tasa de conversión y retención en las campañas de marketing digital del nuevo producto',
    contexto: 'La empresa invirtió presupuesto publicitario en redes sociales, pero solo el 1.2% de los clics se convirtieron en registros de clientes potenciales.',
    raizCausa: [
      'Segmentación imprecisa del público objetivo sin validación del perfil de cliente ideal (Buyer Persona)',
      'Mensajes publicitarios genéricos que no comunican la propuesta de valor diferencial frente a la competencia'
    ],
    ramasEfectos: [
      'Elevado costo por adquisición de cliente (CAC) con retorno negativo de la inversión publicitaria (ROAS)',
      'Bajo volumen de prospectos calificados que ingresan al embudo de ventas'
    ],
    pistas: [
      '¿Qué falló en la definición del público y en la redacción del mensaje para que la gente no se interese?',
      '¿Qué consecuencia económica y comercial tiene gastar dinero en publicidad que no genera prospectos?'
    ]
  },
  {
    id: 'mkt-02',
    programaFormacion: 'Mercadeo',
    nivel: 2,
    nivelEtiqueta: 'Nivel 2: Intermedio',
    problema: 'Deterioro del posicionamiento de marca y pérdida acelerada de relevancia en el segmento joven',
    contexto: 'El último estudio de mercado reveló una caída de 24 puntos en el recuerdo de marca (Top of Mind) entre consumidores de 18 a 28 años.',
    raizCausa: [
      'Canales de comunicación y pauta tradicionales desalineados con los hábitos de consumo de medios digitales',
      'Inexistencia de una estrategia de marketing de contenidos y construcción de comunidad en redes sociales',
      'Propuesta de valor estancada que no responde a las demandas actuales de sostenibilidad e interactividad'
    ],
    ramasEfectos: [
      'Envejecimiento progresivo de la base de clientes activos de la compañía',
      'Migración masiva de consumidores hacia marcas competidoras con mayor afinidad cultural',
      'Disminución del valor de vida del cliente (Customer Lifetime Value - LTV) a largo plazo'
    ],
    pistas: [
      'Las causas son deficiencias en la estrategia comunicativa y propuesta de marca para nuevas audiencias.',
      'Los efectos son el envejecimiento de la cartera de clientes y la fuga hacia competidores modernos.'
    ]
  },
  {
    id: 'mkt-03',
    programaFormacion: 'Mercadeo',
    nivel: 3,
    nivelEtiqueta: 'Nivel 3: Avanzado',
    problema: 'Fracaso comercial en la penetración de una nueva línea de productos ecológicos en el mercado regional',
    contexto: 'A pesar del auge de la tendencia ambiental, el 78% de los lotes fabricados permanecen estancados en los puntos de venta sin demanda real.',
    raizCausa: [
      'Falta de investigación de mercados cuantitativa y cualitativa para medir la disposición real a pagar (WTP)',
      'Estrategia de precios premium fijada sin validar la percepción de beneficios tangibles por parte del consumidor',
      'Selección inadecuada de canales de comercialización sin presencia en cadenas de distribución especializadas',
      'Campaña de comunicación percibida como superficial (greenwashing) por carecer de sellos y certificaciones oficiales'
    ],
    ramasEfectos: [
      'Acumulación crítica de inventario no rotado en bodegas con riesgo inminente de obsolescencia y vencimiento',
      'Pérdida multimillonaria de la inversión en branding, empaques ecológicos y campaña de lanzamiento',
      'Deterioro grave de la credibilidad corporativa y reputación ante organizaciones de consumidores conscientes',
      'Retiro forzoso y prematuro de la línea de productos de los lineales comerciales antes de cumplir 6 meses'
    ],
    pistas: [
      'Identifica como causas la falta de investigación previa, errores de precio, canales inadecuados y comunicación no creíble.',
      'Los efectos son el colapso financiero de la línea, pérdida de credibilidad y retiro del mercado.'
    ]
  },
  {
    id: 'mkt-04',
    programaFormacion: 'Mercadeo',
    nivel: 1,
    nivelEtiqueta: 'Nivel 1: Básico',
    problema: 'Alto porcentaje de carritos de compra abandonados en la tienda de comercio electrónico',
    contexto: 'El 74% de los usuarios que agregan artículos a su cesta digital se marchan sin completar la transacción.',
    raizCausa: [
      'Costos de envío inesperados y excesivamente altos revelados únicamente al final del proceso de pago',
      'Proceso de checkout confuso y obligatorio que exige registrarse con demasiados campos innecesarios'
    ],
    ramasEfectos: [
      'Pérdida de ingresos proyectados en ventas digitales y desperdicio del tráfico atraído',
      'Frustración del usuario que genera abandono definitivo y búsqueda del producto en plataformas rivales'
    ],
    pistas: [
      '¿Qué barreras encuentra el comprador cuando ya decidió el producto pero va a pagar?',
      '¿Qué consecuencia directa experimenta la tienda al perder compras ya iniciadas?'
    ]
  },

  // ========================================================
  // LÍNEA DE FORMACIÓN 2: LOGÍSTICA
  // ========================================================
  {
    id: 'log-01',
    programaFormacion: 'Logística',
    nivel: 1,
    nivelEtiqueta: 'Nivel 1: Básico',
    problema: 'Frecuentes retrasos e incumplimientos en las entregas de pedidos a clientes finales (última milla)',
    contexto: 'El porcentaje de entregas a tiempo (On-Time Delivery) cayó al 67%, provocando una ola de quejas y cancelaciones de compras.',
    raizCausa: [
      'Planificación manual de rutas de distribución sin soporte de software de ruteo dinámico ni GPS',
      'Mantenimiento preventivo deficiente de los vehículos de la flota que genera repetitivas averías mecánicas en ruta'
    ],
    ramasEfectos: [
      'Rechazo de mercancías en destino y aumento del costo operativo por devoluciones y reenvíos',
      'Deterioro de la reputación del servicio y pérdida de clientes recurrentes por insatisfacción'
    ],
    pistas: [
      '¿Qué fallas operativas en la preparación de vehículos y trayectos retrasan los despachos?',
      '¿Qué perjuicio económico y reputacional le ocurre a la empresa cuando el cliente no recibe su pedido a tiempo?'
    ]
  },
  {
    id: 'log-02',
    programaFormacion: 'Logística',
    nivel: 2,
    nivelEtiqueta: 'Nivel 2: Intermedio',
    problema: 'Alto índice de descuadres e inconsistencias entre el inventario físico y los registros del sistema WMS',
    contexto: 'La exactitud de registro de inventario (ERI) se sitúa en 72%, imposibilitando alistar pedidos con certeza y generando despachos erróneos.',
    raizCausa: [
      'Omisión y retraso en el registro inmediato de entradas, traslados y salidas de mercancía en el software de almacén',
      'Distribución caótica de ubicaciones sin señalización estandarizada ni código de barras en estanterías',
      'Ausencia de programas de conteo cíclico periódico y auditorías aleatorias de control de existencias'
    ],
    ramasEfectos: [
      'Quiebres de stock no previstos que paralizan el cumplimiento de pedidos prioritarios',
      'Tiempos excesivos en la operación de picking al no encontrar los productos en sus posiciones teóricas',
      'Compras duplicadas innecesarias que incrementan el costo financiero del capital inmovilizado'
    ],
    pistas: [
      'Las causas son malos hábitos de registro, desorden físico en bodega y falta de control cíclico.',
      'Los efectos golpean los tiempos de despacho, generan roturas de stock y sobrecostos por compras innecesarias.'
    ]
  },
  {
    id: 'log-03',
    programaFormacion: 'Logística',
    nivel: 3,
    nivelEtiqueta: 'Nivel 3: Avanzado',
    problema: 'Elevada tasa de mermas y pérdida de inocuidad en productos perecederos durante la cadena de frío',
    contexto: 'El 19% de los cargamentos de alimentos refrigerados y congelados llegan a los centros de distribución con pérdida irreversible de calidad.',
    raizCausa: [
      'Rupturas térmicas prolongadas durante las operaciones de cargue y descargue en plataformas sin climatización',
      'Termómetros y sensores telemáticos descalibrados o ausencia de monitoreo continuo en tiempo real en los furgones',
      'Uso de embalajes secundarios y materiales de estiba inadecuados sin aislamiento térmico homologado',
      'Inexistencia de protocolos estandarizados para la manipulación y recepción rápida de mercancías sensibles al calor'
    ],
    ramasEfectos: [
      'Pérdidas económicas directas por decomiso, merma y desecho forzoso de alimentos en estado de descomposición',
      'Riesgo inminente de intoxicaciones alimentarias en consumidores con demandas legales de responsabilidad civil',
      'Sanciones de entidades de vigilancia sanitaria que pueden conllevar la clausura temporal de bodegas de almacenamiento',
      'Cancelación de pólizas de seguro de transporte de carga debido a una siniestralidad recurrente e inaceptable'
    ],
    pistas: [
      'Identifica los puntos vulnerables en temperatura, equipos descalibrados, empaques deficientes y falta de protocolos como causas.',
      'Los efectos son pérdidas de alimentos, demandas sanitarias, riesgo a la salud pública y cancelación de seguros.'
    ]
  },
  {
    id: 'log-04',
    programaFormacion: 'Logística',
    nivel: 2,
    nivelEtiqueta: 'Nivel 2: Intermedio',
    problema: 'Sobrecostos desmedidos y demoras prolongadas en la gestión de compras y abastecimiento de materias primas',
    contexto: 'Los tiempos de ciclo de compra (Lead Time de proveedores) aumentaron un 45%, paralizando líneas de ensamble.',
    raizCausa: [
      'Dependencia excesiva de un proveedor único sin plan de contingencia ni homologación de proveedores alternos',
      'Pronósticos de demanda desactualizados que generan compras urgentes a tarifas de flete aéreo imprevistas',
      'Falta de acuerdos de nivel de servicio (SLA) con penalidades claras por entregas tardías'
    ],
    ramasEfectos: [
      'Paradas forzadas en la producción por desabastecimiento de componentes clave',
      'Pérdida del poder de negociación y aceptación forzosa de sobreprecios en el mercado spot',
      'Incumplimiento de compromisos comerciales pactados con clientes industriales'
    ],
    pistas: [
      '¿Qué fallas en la selección de proveedores y pronósticos originan el desabastecimiento?',
      '¿Qué impacto sufren las fábricas y clientes cuando los insumos no llegan?'
    ]
  },

  // ========================================================
  // LÍNEA DE FORMACIÓN 3: VENTAS
  // ========================================================
  {
    id: 'ven-01',
    programaFormacion: 'Ventas',
    nivel: 1,
    nivelEtiqueta: 'Nivel 1: Básico',
    problema: 'Baja tasa de cierre de ventas en las visitas comerciales presenciales a clientes potenciales',
    contexto: 'De cada 50 reuniones presenciales con prospectos, el equipo comercial solo logra concretar 3 acuerdos de compra firmados.',
    raizCausa: [
      'Falta de un proceso previo de calificación de prospectos para verificar presupuesto y necesidad real antes de la visita',
      'Escaso dominio de técnicas de manejo de objeciones de precio y condiciones de pago por parte de los ejecutivos'
    ],
    ramasEfectos: [
      'Incumplimiento reiterado de las metas comerciales mensuales presupuestadas para el equipo',
      'Desmotivación y alta rotación de la fuerza de ventas debido a la falta de comisiones e incentivos'
    ],
    pistas: [
      '¿Por qué el vendedor llega a reuniones con personas que no tienen interés o dinero para comprar?',
      '¿Qué ocurre con el ánimo de los vendedores y con las metas de la empresa cuando no se cierran tratos?'
    ]
  },
  {
    id: 'ven-02',
    programaFormacion: 'Ventas',
    nivel: 2,
    nivelEtiqueta: 'Nivel 2: Intermedio',
    problema: 'Caída significativa en las ventas recurrentes y pérdida de clientes clave en el canal corporativo B2B',
    contexto: 'El 34% de las empresas que compraban habitualmente decidieron no renovar sus contratos de suministro este año.',
    raizCausa: [
      'Inexistencia de un protocolo estructurado de seguimiento y servicio posventa una vez cerrado el primer negocio',
      'Demoras prolongadas en la respuesta a garantías, reclamos técnicos y solicitudes de soporte del cliente corporativo',
      'Desconocimiento de la fuerza comercial sobre técnicas de venta cruzada (Cross-Selling) y venta incremental (Up-Selling)'
    ],
    ramasEfectos: [
      'Aumento drástico en la tasa de cancelación (Churn Rate) en cuentas estratégicas de alto volumen de facturación',
      'Pérdida de ingresos previsibles a largo plazo frente a proveedores competidores más atentos',
      'Deterioro de la reputación comercial y recomendaciones negativas en el gremio empresarial'
    ],
    pistas: [
      'Las causas radican en olvidar al cliente después de la venta, mala atención posventa y no ofrecer mejoras.',
      'Los efectos son la pérdida de contratos a largo plazo, aumento de cancelaciones y daño reputacional.'
    ]
  },
  {
    id: 'ven-03',
    programaFormacion: 'Ventas',
    nivel: 3,
    nivelEtiqueta: 'Nivel 3: Avanzado',
    problema: 'Bajo ticket promedio y estancamiento del embudo de ventas en el canal corporativo de soluciones de alto valor',
    contexto: 'Las oportunidades comerciales con un valor superior a $40.000 USD se quedan estancadas durante meses en la fase de negociación sin cerrarse.',
    raizCausa: [
      'Equipo comercial acostumbrado a la venta transaccional tradicional en lugar de la venta consultiva orientada al retorno de inversión (ROI)',
      'Propuestas comerciales estandarizadas y rígidas que no diagnostican el dolor financiero específico de la empresa cliente',
      'Inexistencia de un sistema CRM integrado para monitorear el pipeline y la trazabilidad de cada fase de la negociación',
      'Desconexión crítica entre el área de mercadeo (que entrega prospectos sin calificar) y los ejecutivos de cuenta sénior'
    ],
    ramasEfectos: [
      'Ciclos de venta excesivamente prolongados (más de 8 meses) con alto desgaste de recursos y abandono de los prospectos',
      'Guerra de precios con descuentos desmedidos que erosionan drásticamente el margen bruto de utilidad de la compañía',
      'Pérdida sistemática de licitaciones estratégicas frente a competidores que ofrecen asesoría consultiva integral',
      'Déficit en el cumplimiento de los pronósticos de ingresos proyectados ante la junta directiva y accionistas'
    ],
    pistas: [
      'Identifica como causas la falta de enfoque consultivo, propuestas no personalizadas, ausencia de CRM y desalineación con mercadeo.',
      'Los efectos son negociaciones eternas, erosión de márgenes por descuentos y pérdida de grandes licitaciones.'
    ]
  },
  {
    id: 'ven-04',
    programaFormacion: 'Ventas',
    nivel: 2,
    nivelEtiqueta: 'Nivel 2: Intermedio',
    problema: 'Alto índice de devoluciones y cancelaciones de compras realizadas a través del canal de televentas',
    contexto: 'El 28% de las ventas telefónicas cerradas son canceladas o devueltas por los clientes antes de los primeros 15 días.',
    raizCausa: [
      'Presión excesiva sobre los teleoperadores para cumplir cuotas numéricas sin verificar la necesidad real del cliente',
      'Guiones de venta con información engañosa o exageración deliberada de las características del producto',
      'Falta de confirmación de pedidos por un canal escrito independiente antes de procesar el cobro'
    ],
    ramasEfectos: [
      'Costos logísticos elevados por transporte inverso y reacondicionamiento de productos devueltos',
      'Aumento de quejas formales ante entidades de protección al consumidor e imposición de multas',
      'Deterioro de la confianza del consumidor en las compras remotas de la marca'
    ],
    pistas: [
      '¿Por qué la venta telefónica apresurada o engañosa provoca que la persona rechace el producto cuando le llega?',
      '¿Qué costos y sanciones sufre la compañía por gestionar devoluciones masivas?'
    ]
  }
];
