import { buildWhatsAppUrl } from '@/lib/utils';

type WhatsAppFloatingButtonProps = {
  companyName: string;
  phoneNumber: string | null;
};

export function WhatsAppFloatingButton({ companyName, phoneNumber }: WhatsAppFloatingButtonProps) {
  const whatsappUrl = buildWhatsAppUrl(
    phoneNumber,
    `Hola ${companyName}, quisiera hacer una consulta.`,
  );

  if (!whatsappUrl) return null;

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Contactar a ${companyName} por WhatsApp`}
      title="Escribir por WhatsApp"
      className="fixed bottom-5 left-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg shadow-black/20 transition-transform hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-green-700"
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" className="h-8 w-8" fill="currentColor">
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.198.297-.768.967-.942 1.165-.173.198-.347.223-.644.075-.297-.149-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.058-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.52.149-.174.198-.298.297-.496.099-.198.05-.372-.025-.521-.074-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51l-.57-.01c-.198 0-.52.074-.793.372-.273.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.073.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.999-3.648-.235-.374a9.86 9.86 0 0 1-1.511-5.26c.002-5.45 4.437-9.884 9.888-9.884 2.64.001 5.122 1.03 6.987 2.898a9.825 9.825 0 0 1 2.892 6.993c-.003 5.45-4.437 9.885-9.883 9.885m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.334.157 11.89c-.001 2.096.547 4.142 1.588 5.946L0 24l6.335-1.662a11.89 11.89 0 0 0 5.709 1.453h.005c6.554 0 11.89-5.334 11.893-11.89a11.82 11.82 0 0 0-3.478-8.413" />
      </svg>
    </a>
  );
}
