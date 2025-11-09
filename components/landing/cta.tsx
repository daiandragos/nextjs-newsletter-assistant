import { Check } from "lucide-react";
import CTAButtons from "./buttons/CTAButtons";

const CTA = () => {
  return (
    <section className="relative overflow-hidden bg-linear-to-br from-blue-600 to-purple-600 py-24 sm:py-32">
      <div className="absolute inset-0 bg-[linear-gradient(to_right, #ffffff12_1px)] bg-size[24px_24px]" />
      <div className="relative mx-auto max-w-7xl px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-4xl font-bold tracking-tight text-white sm:text-5xl">
            Ready to go to the NEXT Level?
          </h2>
          <p className="text-blue-100 leading-8 text-lg mt-6">
            Join millions (or was it billions 🤷‍♂️!?) of users who are already
            using AI to streamline their content creation. Plans starting at
            just $9/month.
          </p>
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <CTAButtons />
          </div>
          <div className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-6 text-white">
            <div className="flex items-center justify-center gap-2">
              <Check className="size-5 text-green-300" />
              <span className="text-sm">Starting at $9/month</span>
            </div>
            <div className="flex items-center justify-center gap-2">
              <Check className="size-5 text-green-300" />
              <span className="text-sm">Cancel anytime</span>
            </div>
            <div className="flex items-center justify-center gap-2">
              <Check className="size-5 text-green-300" />
              <span className="text-sm">No hidden fees</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CTA;
