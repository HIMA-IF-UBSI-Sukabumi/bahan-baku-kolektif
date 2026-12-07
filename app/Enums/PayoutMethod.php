<?php

namespace App\Enums;

enum PayoutMethod: string
{
    case Bank = 'BANK';
    case EWallet = 'E_WALLET';
    case Qris = 'QRIS';
}
