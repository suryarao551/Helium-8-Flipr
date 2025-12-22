![WhatsApp Image 2025-12-22 at 3 22 30 PM](https://github.com/user-attachments/assets/4e7ddbe8-e2c5-4400-8b2c-03f59dc86afc)# 🚚 Smart Multi-City Route Optimization System

## 📖 Overview
The **Smart Multi-City Route Optimization System** is an AI-powered logistics planner designed to optimize delivery routes across multiple cities using real road networks.  
It helps logistics companies reduce travel distance, save time, and respect delivery priorities — ensuring efficient deliveries across wide geographic areas.

---

## 🧩 Problem Statement
Logistics companies often deliver goods to multiple cities using a single truck.  
Manual route planning becomes inefficient when cities are far apart and have varying delivery priorities.

This system intelligently computes the **most efficient route** by:
- Minimizing total travel time and distance  
- Respecting delivery priorities and time constraints  
- Utilizing **real road networks (via OSRM)** instead of straight-line distances  

---

## 🧠 Objective
The main objectives of this system are to:
- Generate optimized routes for multi-city delivery schedules  
- Handle dynamic constraints such as **priority levels** and **delivery time windows**  
- Provide AI-driven reasoning behind the chosen route  

---

## 📥 Input Format
### Required Inputs
- **Source City:** Starting point of the delivery truck  
- **Destination Cities:** List of cities where deliveries must be made  

### Optional Constraints
- **Priority Level:** `High`, `Medium`, or `Low` for each destination  
- **Delivery Time Windows:** Specific hours or intervals for time-sensitive deliveries  

---

## 📤 Output Format
| Output Field | Description |
|---------------|-------------|
| **Unoptimized Route** | Baseline route (in the order cities were entered) |
| **Optimized Route** | AI-computed route using OSRM road networks |
| **Total Travel Time (minutes)** | Estimated total duration of the optimized trip |
| **Total Distance (km)** | Total calculated distance covered |
| **AI Explanation** | Brief reasoning behind the chosen route and constraint handling |

---

## ⚙️ System Constraints
- **Number of destination cities:** 1 to 15  
- **Single vehicle:** Only one truck per optimization run  
- **Road network data:** OpenStreetMap via OSRM backend  
- **Traffic model:** Simulated (not real-time)  
- **Dynamic recalculation:** Route can be recomputed if constraints or destinations change  

<img width="1536" height="1024" alt="image" src="https://github.com/user-attachments/assets/5fe5288b-9f36-4d60-a79b-f7431dd5246c" />
<img width="1600" height="770" alt="image" src="https://github.com/user-attachments/assets/56ac41c7-3ca3-44af-8dff-f64af37f77d1" />
<img width="1086" height="649" alt="image" src="https://github.com/user-attachments/assets/4a5dc675-92a8-4f15-973a-dda65d07301a" />

---

## Swagger UI 
<img width="1880" height="540" alt="Screenshot 2025-12-22 151946" src="https://github.com/user-attachments/assets/74066a30-7f16-43cd-bc08-bb231b1c13c4" />


