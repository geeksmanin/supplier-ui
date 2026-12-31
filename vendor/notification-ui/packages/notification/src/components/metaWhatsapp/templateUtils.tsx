import React from 'react';
import {
  DynamicUrlButtonDef,
  ParsedTemplateComponent,
  ParsedTemplateSummary,
} from './types';

export const extractTemplateVariables = (componentsRaw: any): ParsedTemplateSummary => {
  let headerText = '';
  let headerFormat = '';
  let bodyText = '';
  let footerText = '';
  let bodyVariables: string[] = [];
  let headerVariables: string[] = [];
  const dynamicUrlButtons: DynamicUrlButtonDef[] = [];

  if (!componentsRaw) {
    return { headerText, headerFormat, bodyText, footerText, bodyVariables, headerVariables, dynamicUrlButtons };
  }

  try {
    const components: ParsedTemplateComponent[] = typeof componentsRaw === 'string'
      ? JSON.parse(componentsRaw)
      : componentsRaw;

    if (Array.isArray(components)) {
      for (const comp of components) {
        const compType = comp.type?.toUpperCase();
        if (compType === 'HEADER') {
          if (comp.format) {
            headerFormat = comp.format.toUpperCase();
          }
          if (comp.text) {
            headerText = comp.text;
            const matches = comp.text.match(/\{\{([a-zA-Z0-9_]+)\}\}/g);
            if (matches) {
              headerVariables = Array.from(new Set(matches.map((m) => m.replace(/[{}]/g, ''))));
            }
          }
        } else if (compType === 'BODY' && comp.text) {
          bodyText = comp.text;
          const matches = comp.text.match(/\{\{([a-zA-Z0-9_]+)\}\}/g);
          const varsFound: string[] = [];
          if (matches) {
            matches.forEach((m) => {
              const clean = m.replace(/[{}]/g, '');
              if (!varsFound.includes(clean)) {
                varsFound.push(clean);
              }
            });
          }
          if (comp.example?.body_text_named_params && Array.isArray(comp.example.body_text_named_params)) {
            comp.example.body_text_named_params.forEach((item) => {
              if (item.param_name && !varsFound.includes(item.param_name)) {
                varsFound.push(item.param_name);
              }
            });
          }
          const allNumeric = varsFound.every((v) => !isNaN(Number(v)));
          if (allNumeric) {
            varsFound.sort((a, b) => Number(a) - Number(b));
          }
          bodyVariables = varsFound;
        } else if (compType === 'FOOTER' && comp.text) {
          footerText = comp.text;
        } else if (compType === 'BUTTONS' && Array.isArray(comp.buttons)) {
          comp.buttons.forEach((btn, idx) => {
            if (btn.type?.toUpperCase() === 'URL' && btn.url && btn.url.includes('{{')) {
              const varMatch = btn.url.match(/\{\{([a-zA-Z0-9_]+)\}\}/);
              const prefix = btn.url.includes('{{') ? btn.url.substring(0, btn.url.indexOf('{{')) : '';
              dynamicUrlButtons.push({
                index: idx,
                text: btn.text || `Button ${idx + 1}`,
                url: btn.url,
                variableName: varMatch ? varMatch[1] : '1',
                prefix,
              });
            }
          });
        }
      }
    }
  } catch {
    // ignore parse errors
  }

  return { headerText, headerFormat, bodyText, footerText, bodyVariables, headerVariables, dynamicUrlButtons };
};

export const renderBodyWithHighlights = (text: string, values: Record<string, string>) => {
  if (!text) return null;
  const parts = text.split(/(\{\{[a-zA-Z0-9_]+\}\})/g);
  return parts.map((part, idx) => {
    const match = part.match(/^\{\{([a-zA-Z0-9_]+)\}\}$/);
    if (match) {
      const vName = match[1];
      const val = values[vName];
      if (val && val.trim()) {
        return (
          <span
            key={idx}
            style={{
              backgroundColor: '#fed7aa',
              color: '#9a3412',
              fontWeight: 700,
              padding: '1px 5px',
              borderRadius: '4px',
            }}
          >
            {val}
          </span>
        );
      }
      return (
        <span
          key={idx}
          style={{
            backgroundColor: '#fef08a',
            color: '#854d0e',
            fontWeight: 700,
            padding: '1px 5px',
            borderRadius: '4px',
            border: '1px dashed #ca8a04',
          }}
        >
          {part}
        </span>
      );
    }
    return <span key={idx}>{part}</span>;
  });
};
