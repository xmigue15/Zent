import Foundation
import UIKit
import UserNotifications
import Capacitor

@objc(ZentNotificacionesPlugin)
public class ZentNotificacionesPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "ZentNotificacionesPlugin"
    public let jsName = "ZentNotificaciones"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "obtenerEstadoPermiso", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "solicitarPermiso", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "programarRecordatorio", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "cancelarRecordatorio", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "enviarPrueba", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "enviarAlerta", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "abrirAjustes", returnType: CAPPluginReturnPromise)
    ]

    private let centro = UNUserNotificationCenter.current()
    private let idRecordatorio = "zent.recordatorio.diario"
    private let idPrueba = "zent.prueba.notificacion"

    private static func estado(_ settings: UNNotificationSettings) -> String {
        switch settings.authorizationStatus {
        case .authorized, .provisional, .ephemeral:
            return "granted"
        case .denied:
            return "denied"
        case .notDetermined:
            return "prompt"
        @unknown default:
            return "denied"
        }
    }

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

    @objc func obtenerEstadoPermiso(_ call: CAPPluginCall) {
        centro.getNotificationSettings { settings in
            self.resolver(call, ["estado": Self.estado(settings)])
        }
    }

    @objc func solicitarPermiso(_ call: CAPPluginCall) {
        centro.requestAuthorization(options: [.alert, .sound, .badge]) { _, error in
            if error != nil {
                self.rechazar(call, "No se pudo solicitar el permiso de notificaciones.", codigo: "PERMISO_ERROR")
                return
            }

            self.centro.getNotificationSettings { settings in
                let estado = Self.estado(settings)
                self.resolver(call, ["estado": estado, "concedido": estado == "granted"])
            }
        }
    }

    @objc func programarRecordatorio(_ call: CAPPluginCall) {
        guard let hora = call.getInt("hora"),
              let minuto = call.getInt("minuto"),
              (0...23).contains(hora),
              (0...59).contains(minuto) else {
            rechazar(call, "La hora del recordatorio no es válida.", codigo: "HORA_INVALIDA")
            return
        }

        centro.getNotificationSettings { settings in
            guard Self.estado(settings) == "granted" else {
                self.rechazar(call, "Activa las notificaciones para Zent en los Ajustes de iOS.", codigo: "PERMISO_DENEGADO")
                return
            }

            let contenido = UNMutableNotificationContent()
            contenido.title = "Zent"
            contenido.body = "¿Registraste tus gastos de hoy?"
            contenido.sound = .default

            var componentes = DateComponents()
            componentes.hour = hora
            componentes.minute = minuto

            let disparador = UNCalendarNotificationTrigger(dateMatching: componentes, repeats: true)
            let solicitud = UNNotificationRequest(identifier: self.idRecordatorio, content: contenido, trigger: disparador)

            self.centro.removePendingNotificationRequests(withIdentifiers: [self.idRecordatorio])
            self.centro.add(solicitud) { error in
                if let error = error {
                    self.rechazar(call, "No se pudo programar el recordatorio.", codigo: "PROGRAMAR_ERROR", error: error)
                    return
                }
                self.resolver(call, ["hora": hora, "minuto": minuto])
            }
        }
    }

    @objc func cancelarRecordatorio(_ call: CAPPluginCall) {
        let identificadores = [idRecordatorio]
        centro.removePendingNotificationRequests(withIdentifiers: identificadores)
        centro.removeDeliveredNotifications(withIdentifiers: identificadores)
        resolver(call)
    }

    @objc func enviarPrueba(_ call: CAPPluginCall) {
        centro.getNotificationSettings { settings in
            guard Self.estado(settings) == "granted" else {
                self.rechazar(call, "Activa las notificaciones para Zent en los Ajustes de iOS.", codigo: "PERMISO_DENEGADO")
                return
            }

            let contenido = UNMutableNotificationContent()
            contenido.title = "Zent"
            contenido.body = "Las notificaciones están funcionando correctamente."
            contenido.sound = .default

            let disparador = UNTimeIntervalNotificationTrigger(timeInterval: 5, repeats: false)
            let solicitud = UNNotificationRequest(identifier: self.idPrueba, content: contenido, trigger: disparador)

            self.centro.removePendingNotificationRequests(withIdentifiers: [self.idPrueba])
            self.centro.add(solicitud) { error in
                if let error = error {
                    self.rechazar(call, "No se pudo enviar la notificación de prueba.", codigo: "PRUEBA_ERROR", error: error)
                    return
                }
                self.resolver(call, ["programado": true])
            }
        }
    }

    @objc func enviarAlerta(_ call: CAPPluginCall) {
        let identificador = (call.getString("identificador") ?? "")
            .trimmingCharacters(in: .whitespacesAndNewlines)
        let titulo = (call.getString("titulo") ?? "")
            .trimmingCharacters(in: .whitespacesAndNewlines)
        let cuerpo = (call.getString("cuerpo") ?? "")
            .trimmingCharacters(in: .whitespacesAndNewlines)

        guard !identificador.isEmpty, !cuerpo.isEmpty else {
            rechazar(call, "Los datos del aviso no son válidos.", codigo: "DATOS_INVALIDOS")
            return
        }

        centro.getNotificationSettings { settings in
            guard Self.estado(settings) == "granted" else {
                self.rechazar(
                    call,
                    "Activa las notificaciones para Zent en los Ajustes de iOS.",
                    codigo: "PERMISO_DENEGADO"
                )
                return
            }

            let contenido = UNMutableNotificationContent()
            contenido.title = titulo.isEmpty ? "Zent" : titulo
            contenido.body = cuerpo
            contenido.sound = .default

            let idSolicitud = "zent.aviso.\(identificador)"
            let disparador = UNTimeIntervalNotificationTrigger(timeInterval: 1, repeats: false)
            let solicitud = UNNotificationRequest(
                identifier: idSolicitud,
                content: contenido,
                trigger: disparador
            )

            self.centro.removePendingNotificationRequests(withIdentifiers: [idSolicitud])
            self.centro.removeDeliveredNotifications(withIdentifiers: [idSolicitud])
            self.centro.add(solicitud) { error in
                if let error = error {
                    self.rechazar(
                        call,
                        "No se pudo enviar el aviso.",
                        codigo: "ALERTA_ERROR",
                        error: error
                    )
                    return
                }
                self.resolver(call, ["programado": true])
            }
        }
    }

    @objc func abrirAjustes(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            guard let url = URL(string: UIApplication.openSettingsURLString) else {
                call.reject("No se pudieron abrir los Ajustes de iOS.", "AJUSTES_ERROR")
                return
            }

            UIApplication.shared.open(url, options: [:]) { exito in
                DispatchQueue.main.async {
                    if exito {
                        call.resolve()
                    } else {
                        call.reject("No se pudieron abrir los Ajustes de iOS.", "AJUSTES_ERROR")
                    }
                }
            }
        }
    }
}
