import * as clientService from "../services/clientService.js";

export async function createClient(req, res) {
    const client = await clientService.createClient(req.validatedBody);
    return res.status(201).json({ success: true, data: client });
}

export async function listAdminClients(req, res) {
    const result = await clientService.listClients(req.query, { publicOnly: false });
    return res.status(200).json({ success: true, ...result });
}

export async function listPublicClients(req, res) {
    const result = await clientService.listClients(req.query, { publicOnly: true });
    return res.status(200).json({ success: true, ...result });
}

export async function getClient(req, res) {
    const client = await clientService.getClientById(req.params.id);
    return res.status(200).json({ success: true, data: client });
}

export async function updateClient(req, res) {
    const client = await clientService.updateClient(req.params.id, req.validatedBody);
    return res.status(200).json({ success: true, data: client });
}

export async function deleteClient(req, res) {
    await clientService.deleteClient(req.params.id);
    return res.status(200).json({ success: true, message: "Client deleted successfully." });
}
