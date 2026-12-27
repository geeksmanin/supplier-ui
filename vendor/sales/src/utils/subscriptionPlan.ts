/**
 * Helper utilities for formatting subscription plan and variant display names.
 * Avoids redundant repetition like "Marg ERP - Marg ERP [SKU: nano]" and formats
 * editions cleanly like "Marg ERP - Nano", "Marg ERP - Basic", "Marg ERP - Silver".
 */

export interface FormattedPlanOption {
  displayName: string;
  displayLabel: string;
  editionName: string;
}

export function formatSubscriptionPlanOption(product: any, variant?: any): FormattedPlanOption {
  const prodName = (
    variant?.product_name ||
    variant?.product?.name ||
    product?.name ||
    'Subscription Plan'
  ).trim();

  const rawVarName = (variant?.name || variant?.variant_name || '').trim();
  const rawBrand = (
    variant?.brand_name ||
    variant?.brand?.name ||
    product?.brand_name ||
    product?.brand?.name ||
    (typeof product?.brand === 'string' ? product.brand : '') ||
    ''
  ).trim();

  // Variant edition detection
  let edition = '';
  if (rawVarName && rawVarName.toLowerCase() !== 'default') {
    if (rawVarName.toLowerCase().startsWith(prodName.toLowerCase())) {
      edition = rawVarName.slice(prodName.length).replace(/^[\s\-–—:|]+/, '').trim();
    } else {
      edition = rawVarName;
    }
  }

  if (!edition && variant?.attributes) {
    if (Array.isArray(variant.attributes)) {
      const editionAttr = variant.attributes.find((a: any) =>
        /edition|plan|tier|variant|type/i.test(a.attribute_name || a.name || '')
      );
      if (editionAttr?.value) {
        edition = String(editionAttr.value).trim();
      }
    } else if (typeof variant.attributes === 'object') {
      if (Array.isArray(variant.attrTexts) && variant.attrTexts.length > 0) {
        const text = variant.attrTexts[0];
        edition = text.includes(':') ? text.split(':')[1].trim() : text.trim();
      }
    }
  }

  // Price resolution
  const rawPrice = Number(
    variant?.sale_price ??
    variant?.salePrice ??
    variant?.selling_price ??
    variant?.retail_price ??
    variant?.price ??
    variant?.mrp ??
    product?.sale_price ??
    product?.salePrice ??
    product?.mrp ??
    0
  );

  const priceStr = rawPrice > 0 ? `₹${rawPrice.toLocaleString('en-IN')}` : '';

  // Clean variant edition / name
  const varSegment = edition && edition.toLowerCase() !== prodName.toLowerCase() && edition.toLowerCase() !== 'default'
    ? edition
    : (rawVarName && rawVarName.toLowerCase() !== prodName.toLowerCase() && rawVarName.toLowerCase() !== 'default' ? rawVarName : '');

  // Clean displayName (e.g. "Marg ERP Software | Silver Edition")
  let displayName = prodName;
  if (varSegment) {
    displayName = `${prodName} | ${varSegment}`;
  }

  // Build standard displayLabel: Product Name | Variant Name | Brand | Sale Price (NO SKU CODE)
  const parts: string[] = [prodName];
  if (varSegment) {
    parts.push(varSegment);
  }
  if (rawBrand && rawBrand.toLowerCase() !== prodName.toLowerCase() && rawBrand.toLowerCase() !== varSegment.toLowerCase()) {
    parts.push(rawBrand);
  }
  if (priceStr) {
    parts.push(priceStr.endsWith('/yr') ? priceStr : `${priceStr}/yr`);
  }

  const displayLabel = parts.join(' | ');

  return { displayName, displayLabel, editionName: varSegment || edition };
}

function dedupeSegments(segments: string[]): string[] {
  const unique: string[] = [];
  const seen = new Set<string>();
  for (const seg of segments) {
    const cleaned = seg.trim().replace(/^[\s\-–—:|]+|[\s\-–—:|]+$/g, '').trim();
    if (!cleaned) continue;
    const key = cleaned.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(cleaned);
    }
  }
  return unique;
}

/**
 * Formats a subscription product name cleanly for table listings and badges.
 * Displays: Product Name | Variant Name (pipe-separated, no brand name, no SKU codes, no duplicate segments).
 */
export function formatSubscriptionProductName(name: string, row?: any): string {
  if (!name && !row) return '-';
  let raw = (name || '').trim();

  // Normalize awkward combinations like " - | ", "| -", "- -", "||"
  raw = raw
    .replace(/\s*[-–—|:]+\s*\|\s*/g, ' | ')
    .replace(/\s*\|\s*[-–—:]+\s*/g, ' | ')
    .replace(/\s*[-–—]+\s*/g, ' - ')
    .replace(/(\s*\|\s*)+/g, ' | ')
    .trim();

  // Clean trailing or leading separators
  raw = raw.replace(/^[\s\-–—:|]+|[\s\-–—:|]+$/g, '').trim();

  // If contains " - " or " | ", deduplicate repeated segments case-insensitively and join with " | "
  if (raw.includes(' - ') || raw.includes(' | ')) {
    const segments = dedupeSegments(raw.split(/\s+(?:-|–|—|\|)\s+/));
    if (segments.length >= 1) {
      return segments.join(' | ');
    }
  }

  // If raw is just base product name, check if row has resources with display_name
  const resList = row?.resources || row?.Resources;
  if (Array.isArray(resList) && resList.length > 0) {
    const resName = (resList[0]?.display_name || '').trim();
    if (resName && resName.toLowerCase() !== raw.toLowerCase()) {
      return `${raw} | ${resName}`;
    }
  }

  return raw;
}

/**
 * Safely parses subscription metadata whether it arrives as an object or a JSON string.
 */
export function parseSubscriptionMetadata(metadata: any): Record<string, any> {
  if (!metadata) return {};
  if (typeof metadata === 'string') {
    try {
      const parsed = JSON.parse(metadata);
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
    } catch {
      return {};
    }
  }
  return typeof metadata === 'object' && !Array.isArray(metadata) ? metadata : {};
}

/**
 * Extracts provisioning notes from top-level remarks or metadata.remarks.
 */
export function getSubscriptionProvisioningNotes(subscription: any): string {
  if (!subscription) return '';
  if (typeof subscription.remarks === 'string' && subscription.remarks.trim()) {
    return subscription.remarks;
  }
  const meta = parseSubscriptionMetadata(subscription.metadata);
  return typeof meta.remarks === 'string' ? meta.remarks : '';
}

