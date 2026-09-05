import React from 'react';
import { PayPalCheckoutModal, PayPalSuccessResult } from './PayPalCheckoutModal';
import { BusinessOffer } from '../../types';

interface StripeCheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  offer: BusinessOffer | null;
  onSuccess: (result?: any) => void;
}

/**
 * @deprecated Migrated to PayPal. Uses PayPalCheckoutModal internally.
 */
export const StripeCheckoutModal: React.FC<StripeCheckoutModalProps> = ({
  isOpen,
  onClose,
  offer,
  onSuccess,
}) => {
  return (
    <PayPalCheckoutModal
      isOpen={isOpen}
      onClose={onClose}
      offer={offer}
      onSuccess={onSuccess}
    />
  );
};
