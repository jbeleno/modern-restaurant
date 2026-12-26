import { z } from 'zod/mini';
import { reservationSchema } from '../../domain/booking';
import type { Reservation } from '../../domain/booking';
import { EMPTY_ORDER, orderSchema } from '../../domain/order';
import type { Order } from '../../domain/order';
import { createPersistentStore } from '../../lib/persistentStore';

export const orderStore = createPersistentStore<Order>('burdo:order:v1', orderSchema, EMPTY_ORDER);

export const reservationStore = createPersistentStore<Reservation | null>(
  'burdo:reservation:v1',
  z.nullable(reservationSchema),
  null
);
