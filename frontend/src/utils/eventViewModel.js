export function normalizeEvent(event, template) {
  return {
    ...template,
    ...event,
    imageUrl:
      event.imageUrl?.startsWith('/assets') || event.imageUrl?.startsWith('data:')
        ? event.imageUrl
        : (template?.imageUrl ?? event.imageUrl),
    description: event.description ?? template?.description ?? event.summary ?? '',
    benefits: Array.isArray(event.benefits)
      ? event.benefits
      : Array.isArray(template?.benefits)
        ? template.benefits
        : [],
    refundPolicies: Array.isArray(event.refundPolicies)
      ? event.refundPolicies
      : Array.isArray(template?.refundPolicies)
        ? template.refundPolicies
        : [],
  }
}
