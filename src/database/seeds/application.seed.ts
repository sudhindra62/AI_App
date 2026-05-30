/**
 * application.seed.ts — Demo Application Seed
 *
 * Seeds one realistic demo application: a "Product Inventory" CRM
 * with multiple entities and fields — to showcase the Rendering Engine.
 *
 * IDEMPOTENT: Uses upsert on unique slug.
 */

import { type PrismaClient } from '@prisma/client';

export async function seedApplications(
  prisma: PrismaClient,
  userId: string
): Promise<void> {
  // ── Demo App: Product Inventory ─────────────────────────────────
  const app = await (prisma as any).generatedApplication.upsert({
    where: { slug: 'demo-product-inventory' },
    update: { name: 'Product Inventory', status: 'ACTIVE' },
    create: {
      userId,
      name: 'Product Inventory',
      slug: 'demo-product-inventory',
      description: 'A demo inventory management application showcasing AppForge AI capabilities.',
      icon: 'package',
      coverColor: '#6366f1',
      status: 'ACTIVE',
      visibility: 'PRIVATE',
      isPublished: true,
      publishedAt: new Date(),
      version: 1,
      metadata: {
        demoApp: true,
        createdBy: 'seed',
      },
    },
  });

  // ── ApplicationConfig ─────────────────────────────────────────
  await (prisma as any).applicationConfig.upsert({
    where: { applicationId: app.id },
    update: {},
    create: {
      applicationId: app.id,
      primaryColor: '#6366f1',
      secondaryColor: '#8b5cf6',
      accentColor: '#ec4899',
      fontFamily: 'Inter',
      borderRadius: 'md',
      darkMode: false,
      defaultLocale: 'en',
      supportedLocales: ['en', 'es', 'hi'],
      timezone: 'Asia/Kolkata',
      dateFormat: 'DD/MM/YYYY',
      enabledModules: ['CSV_IMPORT', 'I18N', 'NOTIFICATIONS'],
      allowRegistration: false,
      navStyle: 'sidebar',
    },
  });

  // ── Entity: Product ──────────────────────────────────────────────
  const productEntity = await (prisma as any).generatedEntity.upsert({
    where: { applicationId_slug: { applicationId: app.id, slug: 'products' } },
    update: {},
    create: {
      applicationId: app.id,
      name: 'Product',
      pluralName: 'Products',
      slug: 'products',
      description: 'Inventory product catalog',
      icon: 'package',
      color: '#6366f1',
      displayField: 'productName',
      orderIndex: 0,
      hasTimestamps: true,
      hasSoftDelete: true,
      permissions: {
        create: ['USER', 'ADMIN'],
        read: ['USER', 'ADMIN'],
        update: ['USER', 'ADMIN'],
        delete: ['ADMIN'],
      },
      listConfig: { defaultSort: 'createdAt', defaultOrder: 'desc', pageSize: 20 },
    },
  });

  // ── Fields for Product ────────────────────────────────────────
  const productFields = [
    {
      name: 'productName',
      label: 'Product Name',
      type: 'TEXT',
      isRequired: true,
      isSearchable: true,
      isSortable: true,
      orderIndex: 0,
      placeholder: 'Enter product name',
      validation: { minLength: 2, maxLength: 255 },
    },
    {
      name: 'sku',
      label: 'SKU',
      type: 'TEXT',
      isRequired: true,
      isUnique: true,
      isSortable: true,
      orderIndex: 1,
      placeholder: 'e.g. PROD-001',
      helpText: 'Stock Keeping Unit — must be unique',
    },
    {
      name: 'description',
      label: 'Description',
      type: 'TEXTAREA',
      isRequired: false,
      orderIndex: 2,
      isHiddenInList: true,
      placeholder: 'Product description...',
    },
    {
      name: 'price',
      label: 'Price',
      type: 'CURRENCY',
      isRequired: true,
      isSortable: true,
      isFilterable: true,
      orderIndex: 3,
      prefix: '₹',
      validation: { min: 0 },
    },
    {
      name: 'stock',
      label: 'Stock Quantity',
      type: 'NUMBER',
      isRequired: true,
      isSortable: true,
      isFilterable: true,
      orderIndex: 4,
      defaultValue: 0,
      validation: { min: 0 },
    },
    {
      name: 'category',
      label: 'Category',
      type: 'SELECT',
      isRequired: true,
      isFilterable: true,
      orderIndex: 5,
      options: [
        { label: 'Electronics', value: 'electronics', color: '#3b82f6' },
        { label: 'Clothing', value: 'clothing', color: '#ec4899' },
        { label: 'Food & Beverage', value: 'food', color: '#22c55e' },
        { label: 'Books', value: 'books', color: '#f59e0b' },
        { label: 'Other', value: 'other', color: '#94a3b8' },
      ],
    },
    {
      name: 'tags',
      label: 'Tags',
      type: 'MULTI_SELECT',
      isRequired: false,
      isHiddenInList: true,
      orderIndex: 6,
      options: [
        { label: 'Featured', value: 'featured' },
        { label: 'Sale', value: 'sale' },
        { label: 'New Arrival', value: 'new_arrival' },
        { label: 'Best Seller', value: 'best_seller' },
      ],
    },
    {
      name: 'isActive',
      label: 'Active',
      type: 'BOOLEAN',
      isRequired: false,
      defaultValue: true,
      orderIndex: 7,
      helpText: 'Inactive products are hidden from the storefront',
    },
    {
      name: 'productImage',
      label: 'Product Image',
      type: 'IMAGE',
      isRequired: false,
      isHiddenInList: false,
      orderIndex: 8,
      fileConfig: { maxSizeMB: 5, acceptedTypes: ['image/png', 'image/jpeg', 'image/webp'] },
    },
  ];

  for (const field of productFields) {
    const existing = await (prisma as any).generatedField.findUnique({
      where: { entityId_name: { entityId: productEntity.id, name: field.name } },
    });
    if (!existing) {
      await (prisma as any).generatedField.create({
        data: {
          entityId: productEntity.id,
          ...field,
          options: field.options ?? undefined,
          validation: field.validation ?? undefined,
          fileConfig: field.fileConfig ?? undefined,
          defaultValue: field.defaultValue !== undefined ? field.defaultValue : undefined,
        } as any,
      });
    }
  }

  // ── Entity: Supplier ─────────────────────────────────────────────
  const supplierEntity = await (prisma as any).generatedEntity.upsert({
    where: { applicationId_slug: { applicationId: app.id, slug: 'suppliers' } },
    update: {},
    create: {
      applicationId: app.id,
      name: 'Supplier',
      pluralName: 'Suppliers',
      slug: 'suppliers',
      description: 'Product suppliers and vendors',
      icon: 'building-2',
      color: '#22c55e',
      displayField: 'supplierName',
      orderIndex: 1,
      hasTimestamps: true,
    },
  });

  const supplierFields = [
    { name: 'supplierName', label: 'Supplier Name', type: 'TEXT', isRequired: true, isSearchable: true, orderIndex: 0 },
    { name: 'contactEmail', label: 'Contact Email', type: 'EMAIL', isRequired: true, orderIndex: 1 },
    { name: 'contactPhone', label: 'Contact Phone', type: 'PHONE', isRequired: false, orderIndex: 2 },
    { name: 'website', label: 'Website', type: 'URL', isRequired: false, orderIndex: 3 },
    { name: 'address', label: 'Address', type: 'TEXTAREA', isRequired: false, isHiddenInList: true, orderIndex: 4 },
    { name: 'rating', label: 'Rating', type: 'RATING', isRequired: false, isFilterable: true, orderIndex: 5 },
  ];

  for (const field of supplierFields) {
    const existing = await (prisma as any).generatedField.findUnique({
      where: { entityId_name: { entityId: supplierEntity.id, name: field.name } },
    });
    if (!existing) {
      await (prisma as any).generatedField.create({
        data: { entityId: supplierEntity.id, ...field } as any,
      });
    }
  }

  // ── Seed a demo notification ──────────────────────────────────
  await (prisma as any).notification.create({
    data: {
      userId,
      type: 'SUCCESS',
      title: '🎉 Welcome to AppForge AI!',
      body: 'Your demo application "Product Inventory" has been set up. Explore entities, fields, and workflows to see AppForge AI in action.',
      channels: ['IN_APP'],
      actionUrl: `/apps/demo-product-inventory`,
      actionLabel: 'Open App',
      sourceType: 'SYSTEM',
      sourceId: app.id,
    } as any,
  });

  // ── Seed a demo audit log ────────────────────────────────────
  await (prisma as any).auditLog.create({
    data: {
      userId,
      action: 'CREATE',
      resourceType: 'GeneratedApplication',
      resourceId: app.id,
      resourceName: 'Product Inventory',
      newValue: { name: 'Product Inventory', slug: 'demo-product-inventory' },
      success: true,
      metadata: { seeded: true },
    } as any,
  });
}
