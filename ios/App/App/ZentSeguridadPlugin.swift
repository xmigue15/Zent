import Foundation
import LocalAuthentication
import Capacitor

@objc(ZentSeguridadPlugin)
public class ZentSeguridadPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "ZentSeguridadPlugin"
    public let jsName = "ZentSeguridad"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "obtenerEstado", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "autenticar", returnType: CAPPluginReturnPromise)
    ]

    private func resolver(_ call: CAPPluginCall, _ datos: [String: Any] = [:]) {
        DispatchQueue.main.async {
            if datos.isEmpty {
                call.resolve()
            } else {
                call.resolve(datos)
            }
        }
    }

    private func rechazar(_ call: CAPPluginCall, _ mensaje: String, codigo: String, error: Error? = nil) {
        DispatchQueue.main.async {
            call.reject(mensaje, codigo, error)
        }
    }

    private static func tipoBiometria(_ context: LAContext) -> String {
        switch context.biometryType {
        case .faceID:
            return "faceID"
        case .touchID:
            return "touchID"
        case .none:
            return "none"
        @unknown default:
            return "unknown"
        }
    }

    private static func mensajeNoDisponible(_ error: NSError?) -> String {
        if let error = error, let codigo = LAError.Code(rawValue: error.code) {
            switch codigo {
            case .biometryNotEnrolled:
                return "Configura Face ID en los Ajustes de iOS para usar esta función."
            case .biometryLockout:
                return "Face ID está bloqueado temporalmente. Desbloquea el iPhone con tu código e inténtalo de nuevo."
            case .biometryNotAvailable:
                return "Face ID no está disponible en este dispositivo."
            case .passcodeNotSet:
                return "Configura un código en el iPhone para usar esta función."
            default:
                return "Face ID no está disponible en este dispositivo."
            }
        }

        return "Face ID no está disponible en este dispositivo."
    }

    @objc func obtenerEstado(_ call: CAPPluginCall) {
        let contexto = LAContext()
        var error: NSError?
        let disponible = contexto.canEvaluatePolicy(.deviceOwnerAuthenticationWithBiometrics, error: &error)
        let biometria = Self.tipoBiometria(contexto)
        let motivo = disponible ? "" : Self.mensajeNoDisponible(error)
        resolver(call, ["disponible": disponible, "biometria": biometria, "motivo": motivo])
    }

    @objc func autenticar(_ call: CAPPluginCall) {
        let motivoRecibido = call.getString("motivo")?.trimmingCharacters(in: .whitespacesAndNewlines) ?? ""
        let motivo = motivoRecibido.isEmpty ? "Desbloquea Zent para ver tus finanzas." : motivoRecibido
        let contexto = LAContext()
        contexto.localizedCancelTitle = "Cancelar"
        contexto.localizedFallbackTitle = "Usar código"

        DispatchQueue.main.async {
            contexto.evaluatePolicy(.deviceOwnerAuthentication, localizedReason: motivo) { exito, error in
                if exito {
                    self.resolver(call, ["autenticado": true])
                    return
                }

                if let laError = error as? LAError {
                    switch laError.code {
                    case .userCancel, .systemCancel, .appCancel:
                        self.rechazar(call, "Autenticación cancelada.", codigo: "CANCELADO", error: error)
                        return
                    case .biometryNotAvailable:
                        self.rechazar(call, "Face ID no está disponible en este dispositivo.", codigo: "NO_DISPONIBLE", error: error)
                        return
                    case .biometryNotEnrolled:
                        self.rechazar(call, "Configura Face ID en los Ajustes de iOS para usar esta función.", codigo: "NO_CONFIGURADO", error: error)
                        return
                    case .biometryLockout:
                        self.rechazar(call, "Face ID está bloqueado temporalmente. Desbloquea el iPhone con tu código e inténtalo de nuevo.", codigo: "BLOQUEADO", error: error)
                        return
                    case .passcodeNotSet:
                        self.rechazar(call, "Configura un código en el iPhone para usar esta función.", codigo: "SIN_CODIGO", error: error)
                        return
                    case .authenticationFailed:
                        self.rechazar(call, "No se pudo verificar tu identidad. Inténtalo de nuevo.", codigo: "FALLO", error: error)
                        return
                    default:
                        break
                    }
                }

                self.rechazar(call, "No se pudo verificar tu identidad.", codigo: "FALLO", error: error)
            }
        }
    }
}
