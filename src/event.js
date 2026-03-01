import dayjs from "dayjs";
import "dayjs/locale/fr.js";
import localizedFormat from "dayjs/plugin/localizedFormat.js";
import weekOfYear from "dayjs/plugin/weekOfYear.js";
import axios from 'axios';
import { cleanDatas } from "./cleanDatas.js"

dayjs.locale("fr");
dayjs.extend(localizedFormat);
dayjs.extend(weekOfYear);

//mode dégradé, l'appel API est remplacé par des donéees en brute
function getBrutDatas(startDateArg, endDateArg) {
    const result = cleanDatas.filter(e => {
        const { startDate, endDate } = e;
        return startDate >= startDateArg && endDate <= endDateArg;
    });
    return result
}

// get datas from API
export function getEvent(isDaily) {
    let date;
    let request;
    if (isDaily) {
        let today = dayjs().format('YYYY-MM-DD')
        date = [today, today]
        //mode dégradé, l'appel API est remplacé par des donéees en brute
        request = getBrutDatas2(date[0], date[1])
        // request = 'https://data.toulouse-metropole.fr/api/v2/catalog/datasets/agenda-des-manifestations-culturelles-so-toulouse/records?where=lieu_nom%3D%22ZENITH%20TOULOUSE%20METROPOLE%22%20AND%20date_debut%3C%3D%22' + date[0] + '%22%20AND%20date_fin%3E%3D%22' + date[1] + '%22&order_by=date_debut%20asc&limit=100&offset=0&refine=&timezone=UTC'
    } else {
        let startWeek = dayjs().startOf("week").add(7, 'day').format('YYYY-MM-DD')
        let endWeek = dayjs().endOf("week").add(7, 'day').format('YYYY-MM-DD')
        date = [startWeek, endWeek]
        //mode dégradé, l'appel API est remplacé par des donéees en brute
        request = getBrutDatas(date[0], date[1])
        // request = 'https://data.toulouse-metropole.fr/api/v2/catalog/datasets/agenda-des-manifestations-culturelles-so-toulouse/records?where=lieu_nom%3D%22ZENITH%20TOULOUSE%20METROPOLE%22%20AND%20date_debut%3C%3D%22' + date[1] + '%22%20AND%20date_fin%3E%3D%22' + date[0] + '%22&order_by=date_debut%20asc&limit=100&offset=0&refine=&timezone=UTC'
    }

    try {
        // let data = await axios.get(request);
        const data = request;
        if (data.length > 0) {
            return data
        } else {
            return null
        }
    } catch (error) {
        console.error(error);
    }
}

export function format(data, dailyMode) {
    let textDailyMode = dailyMode ? "d'aujourd'hui" : "de la semaine"
    let text = data.length === 1 ? "L'évènement " + textDailyMode + " est : \n" : "Les évènements " + textDailyMode + " sont : \n"
    for (const event of data) {
        const timeText = event.time.length === 1
            ? event.time[0]
            : `${event.time.slice(0, -1).join(", ")} et à ${event.time[event.time.length - 1]}`;

        if (dailyMode) {
            text = text + '- ' + event.name + ' à ' + timeText + '\n'
        } else {
            text = text + '- ' + event.name + ' ' + new Date(event.startDate).toLocaleDateString('fr-FR', { weekday: 'long' }) + ' à ' + timeText + '\n';
        }
    }
    return text
}