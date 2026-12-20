import { publicOrigin, readBody, sameOrigin, verifyCaptcha } from "@/lib/api";
import { getSupportStore } from "@/lib/support-store";
import {
  supportIdentity,
  supportResponse,
  supportError,
  throttleSupport,
} from "@/lib/support-api";
import { supportDeadline } from "@/lib/support-deadline";
import {
  inquiryEmailConfig,
  notifyWebsitePackageIntake,
  type InquiryNotification,
} from "@/lib/support-email";
import {
  PACKAGE_INTAKE_MAX_BYTES,
  parsePackageIntake,
  savePackageIntake,
} from "@/lib/website-package-intake";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    return await supportDeadline(
      async (signal) => {
        sameOrigin(request);
        const intake = parsePackageIntake(
          await supportDeadline(
            async () => readBody(request, PACKAGE_INTAKE_MAX_BYTES),
            4000,
            signal,
            "Your brief took too long to upload. Please try again.",
          ),
        );
        const identity = supportIdentity(request);
        if (!intake)
          return supportResponse({ received: true }, request, identity, 202);
        const store = getSupportStore(signal);
        await supportDeadline(
          (storageSignal) =>
            throttleSupport(
              getSupportStore(storageSignal),
              request,
              identity.owner,
            ),
          4000,
          signal,
          "We could not check the request limit. Please try again.",
        );
        await supportDeadline(
          (captchaSignal) =>
            verifyCaptcha(
              intake.captchaToken,
              new URL(publicOrigin(request)).hostname,
              "website-package-intake",
              captchaSignal,
            ),
          8000,
          signal,
          "Security verification took too long. Please try again.",
        );
        const reference = await supportDeadline(
          () => savePackageIntake(store, identity.owner, intake),
          4000,
          signal,
          "Your brief could not be saved in time. Please try again.",
        );
        let notification: InquiryNotification = "unconfirmed";
        let acknowledgment: InquiryNotification = "unconfirmed";
        const mailConfig = inquiryEmailConfig();
        if (mailConfig) {
          const recordKey = `inquiries/website-package/${identity.owner}/${intake.requestId}`;
          notification = await supportDeadline(
            (mailSignal) =>
              notifyWebsitePackageIntake(
                store,
                recordKey,
                mailConfig,
                mailSignal,
                undefined,
                "notification",
              ),
            12000,
            signal,
            "The brief was saved, but its email notice is not confirmed.",
          ).catch(() => "unconfirmed");
          acknowledgment = await supportDeadline(
            (mailSignal) =>
              notifyWebsitePackageIntake(
                store,
                recordKey,
                mailConfig,
                mailSignal,
                undefined,
                "acknowledgment",
              ),
            12000,
            signal,
            "The brief was saved, but its email notice is not confirmed.",
          ).catch(() => "unconfirmed");
        }
        return supportResponse(
          {
            reference,
            paymentStatus: "not-verified",
            notification,
            acknowledgment,
          },
          request,
          identity,
          notification === "accepted" && acknowledgment === "accepted"
            ? 201
            : 202,
        );
      },
      24000,
      request.signal,
      "Your brief could not be saved in time. Please try again.",
    );
  } catch (error) {
    return supportError(error);
  }
}
