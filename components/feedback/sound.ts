// Interface sounds come from the woodnote package (github.com/vpn-cli/woodnote), which started as
// this file. Visitors' on/off choice has always been kept under "portfolio-sound", so woodnote is
// pointed at that key here. Everything on the site imports sounds from this module, so the key is
// set before the first sound plays or the first choice is read.
import { configureSound } from "woodnote";

configureSound({ storageKey: "portfolio-sound" });

export * from "woodnote";
