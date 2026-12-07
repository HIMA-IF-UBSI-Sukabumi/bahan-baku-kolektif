<?php

namespace App\Enums;

enum UserRole: string
{
    case Admin = 'ADMIN';
    case Customer = 'CUSTOMER';
    case Supplier = 'SUPPLIER';
}
