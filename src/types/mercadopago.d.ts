/*
 * Tipos mínimos del SDK de Mercado Pago (js/v2) para el Payment Brick.
 * Sólo cubren lo que usa src/components/MpBrick.tsx: si más adelante hace
 * falta otra parte del SDK, se agrega acá.
 */

/* Datos del formulario de tarjeta que llegan al callback onSubmit */
export interface MpFormData {
  token?: string
  payment_method_id?: string
  payment_method_type?: string
  installments?: string | number
  payer?: { email?: string }
}

/* Error del brick: el SDK manda un objeto con message */
export interface MpBrickError {
  message?: string
  [key: string]: unknown
}

/* Callbacks del Payment Brick */
export interface MpPaymentBrickCallbacks {
  onReady?: () => void
  onError?: (error: MpBrickError) => void
  /* Resolver saca al brick de "procesando"; reject le hace mostrar el error */
  onSubmit?: (params: { formData: MpFormData }) => Promise<unknown>
}

/* Configuración que acepta bricks().create('payment', …) */
export interface MpPaymentBrickSettings {
  initialization: {
    amount: number
    payer?: { email?: string }
  }
  customization?: {
    paymentMethods?: {
      creditCard?: 'all' | string[]
      debitCard?: 'all' | string[]
      maxInstallments?: number
    }
  }
  callbacks?: MpPaymentBrickCallbacks
}

/* Builder que devuelve mp.bricks() */
export interface MpBricksBuilder {
  create: (
    brick: 'payment',
    containerId: string,
    settings: MpPaymentBrickSettings,
  ) => Promise<unknown>
}

/* Instancia del SDK */
export interface MercadoPagoInstance {
  bricks: () => MpBricksBuilder
}

/* Constructor global que inyecta el script del SDK */
export interface MercadoPagoConstructor {
  new (publicKey: string, options?: { locale?: string }): MercadoPagoInstance
}

declare global {
  interface Window {
    /* Lo define el script https://sdk.mercadopago.com/js/v2 */
    MercadoPago: MercadoPagoConstructor
  }
}
