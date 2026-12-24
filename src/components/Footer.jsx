import fleurDeLis from "../public/fleur-de-lis.svg";
import { HelpCircle, Users } from "lucide-react";

const Footer = () => {
  return (
    <footer className="sm:text-sm text-xs text-gray-700 dark:text-gray-200 py-2  bg-white dark:bg-gray-900 shadow-[0_0_5px_rgba(0,0,0,0.1)]">
      <div className="max-w-7xl mx-auto sm:px-4 px-4 flex flex-col sm:flex-row justify-between ">
        <div className="flex sm:space-x-5  justify-between items-center">
          <a
            href="https://malopolanie.zhr.pl/"
            target="_blank"
            rel="noopener noreferrer"
            className="order-2 sm:order-1"
          >
            <img
              src={fleurDeLis}
              alt="Fleur-de-lis"
              className="sm:w-16 sm:h-16 w-12 h-12 "
            />
          </a>
          <div className="flex flex-col  order-1 sm:order-2">
            <div className="flex items-center space-x-2 mb-1">
              <HelpCircle/>
              <p className=" font-semibold">Pomoc:</p>
            </div>

            <p>
              Przewodniczący KHO:{" "}
              <a href="mailto:jakub.prazuch@zhr.pl" className=" underline">
                jakub.prazuch@zhr.pl
              </a>
            </p>
            <p>
              Przewodniczący KHR:{" "}
              <a href="mailto:andrzej.zarnowski@zhr.pl" className=" underline">
                andrzej.zarnowski@zhr.pl
              </a>
            </p>
            <a
              href="https://docs.google.com/document/d/12wTY5RIqV-cW0qCR6CpVqI0vjONMriKdgoqaYzTj5C8/preview"
              target="_blank"
              rel="noopener noreferrer"
              className=" underline"
            >
              Instrukcja eKapituła
            </a>
          </div>
        </div>

        <div className="flex flex-col sm:mt-0 mt-4 sm:items-start">
          <div className="flex items-center space-x-2 mb-1">
            <Users/>
            <p className=" font-semibold">Autorzy:</p>
          </div>
          <p>
            phm. Jakub Prażuch HR -{" "}
            <a
              href="mailto:jakub.prazuch@zhr.pl"
              className=" underline"
            >
              jakub.prazuch@zhr.pl
            </a>
          </p>
          <p>
            pwd. Jakub Pomorski HR -{" "}
            <a
              href="mailto:jakub.pomorski@zhr.pl"
              className=" underline"
            >
              jakub.pomorski@zhr.pl
            </a>{" "}
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
