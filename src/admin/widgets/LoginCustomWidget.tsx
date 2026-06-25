import type { WidgetConfig } from "@medusajs/admin";
const logoUrl =
  "https://pub-9f70c8529e1d47ab90225640bcffecd9.r2.dev/logo_96x96.png";

const LoginCustomizationsWidget = () => {
  return (
    <div className="text-center absolute h-[120px] w-[300px] -mt-[90px] bg-white">
      <div className="mx-auto h-[72px] w-[72px] rounded-full mb-4 flex items-center justify-center bg-black">
        <img
          src={logoUrl}
          alt="Cartago4x4 Logo"
          className="h-[64px] w-[64px] rounded-full"
        />
      </div>

      <h1 className="text-lg text-slate-600 font-bold">Cartago4x4 Admin</h1>
    </div>
  );
};

export const config: WidgetConfig = {
  zone: "login.before", // O "login.after" según la ubicación deseada
};

export default LoginCustomizationsWidget;
